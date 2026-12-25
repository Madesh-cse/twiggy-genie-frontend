export interface OrderStatusEvent {
  orderId: string;
  previousStatus: string;
  status: string;
  updatedAt: string;
}

export interface OrderSnapshot {
  _id: string;
  status: string;
  statusUpdatedAt?: string;
}

interface OrderEventHandlers {
  onSnapshot?: (order: OrderSnapshot) => void;
  onStatusUpdate?: (event: OrderStatusEvent) => void;
  onError?: (error: Error) => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const MAX_RETRIES = 5;
const INITIAL_RETRY_DELAY = 1000;
const MAX_RETRY_DELAY = 10000;

function waitForRetry( delay: number, signal: AbortSignal,): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      resolve();
      return;
    }

    const timer = setTimeout(() => {
      signal.removeEventListener("abort", handleAbort);
      resolve();
    }, delay);

    const handleAbort = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", handleAbort);
      resolve();
    };

    signal.addEventListener("abort", handleAbort, {
      once: true,
    });
  });
}

async function connectToOrderStream( orderId: string, handlers: OrderEventHandlers,  signal: AbortSignal,): Promise<void> {
  const token = localStorage.getItem("twiggy_token") ||   sessionStorage.getItem("twiggy_token");
  if (!token) {
    throw new Error("Authentication required.");
  }

  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/v1/orders/${encodeURIComponent(orderId)}/events`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "text/event-stream",
      },
      cache: "no-store",
      signal,
    },
  );

  if (!response.ok) {
    if (response.status === 401 ||response.status === 403 ||response.status === 404) {
      throw new Error(
        `Order tracking unavailable (${response.status}).`,
      );
    }

    throw new Error( `Temporary order tracking error (${response.status}).`,);
  }

  if (!response.body) {
    throw new Error("Order tracking stream is unavailable.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const processFrame = (frame: string) => {
    if (!frame.trim()) return;
    let eventType = "message";
    const dataLines: string[] = [];
    for (const line of frame.split(/\r?\n/)) {
      if (line.startsWith("event:")) {
        eventType = line.slice(6).trim();
      }

      if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trimStart());
      }
    }

    if (dataLines.length === 0) return;

    try {
      const data = JSON.parse(dataLines.join("\n"));

      if (eventType === "order_snapshot") {
        handlers.onSnapshot?.(data as OrderSnapshot);
      }

      if (eventType === "order_status") {
        handlers.onStatusUpdate?.(data as OrderStatusEvent);
      }
    } catch {
      handlers.onError?.(
        new Error("Invalid order tracking event received."),
      );
    }
  };

  try {
    while (!signal.aborted) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const frames = buffer.split(/\r?\n\r?\n/);
      buffer = frames.pop() ?? "";
      for (const frame of frames) {
        processFrame(frame);
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) {
      processFrame(buffer);
    }
  } finally {
    try {
      await reader.cancel();
    } catch {
      // Stream may already be closed.
    }

    reader.releaseLock();
  }
}

export const subscribeToOrderEvents = async ( orderId: string,  handlers: OrderEventHandlers,  signal: AbortSignal,): Promise<void> => {
  let retries = 0;
  while (!signal.aborted) {
    try {
      await connectToOrderStream(
        orderId,
        handlers,
        signal,
      );

      if (signal.aborted) return;

      throw new Error("Order tracking connection closed.");
    } catch (error) {
      if (signal.aborted) return;

      const connectionError =error instanceof Error  ? error  : new Error("Order tracking connection failed.");

      if (
        connectionError.message.includes("(401)") ||
        connectionError.message.includes("(403)") ||
        connectionError.message.includes("(404)")
      ) {
        handlers.onError?.(connectionError);
        throw connectionError;
      }

      if (retries >= MAX_RETRIES) {
        handlers.onError?.(
          new Error(
            "Unable to restore live order tracking. Please refresh to reconnect.",
          ),
        );
        throw connectionError;
      }

      const delay = Math.min(
        INITIAL_RETRY_DELAY * 2 ** retries,
        MAX_RETRY_DELAY,
      );

      retries += 1;

      await waitForRetry(delay, signal);
    }
  }
};
