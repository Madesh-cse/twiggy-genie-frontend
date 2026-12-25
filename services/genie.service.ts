import axios from "axios";

const genieApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_GENIE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export interface ChatRequest {
  message: string;
  conversationId?: string;
}

export interface ChatResponse {
  conversationId: string;
  reply: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export type ChatStreamEvent = | { type: "text_delta"; delta: string }  | { type: "tool_start"; toolName: string }
  | { type: "tool_complete"; toolName: string }
  | { type: "tool_error"; toolName: string }
  | {
      type: "message_complete";
      conversationId?: string;
      reply?: string;
    }
  |{
    type: "order_placed";
    orderId: string;
    status: string;
  }

export interface StreamCallbacks {
  onEvent: (event: ChatStreamEvent) => void;
}

const getAuthToken = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }

  return (localStorage.getItem("twiggy_token") ?? sessionStorage.getItem("twiggy_token") );
};

export const sendChatMessage = async ( payload: ChatRequest,): Promise<ChatResponse> => {
  const token = getAuthToken();
  if (!token) {
    throw new Error("Authentication required. Please log in.");
  }
  const response = await genieApi.post<ApiResponse<ChatResponse>>( "/api/v1/chat",
    payload,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
  return response.data.data;
};



const parseSSEFrame = (frame: string): ChatStreamEvent | null => {
  let eventName = "";
  const dataLines: string[] = [];
  for (const line of frame.split(/\r?\n/)) {
    if (line.startsWith("event:")) {
      eventName = line.slice(6).trim();
    }
    if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trimStart());
    }
  }
  if (dataLines.length === 0) return null;
  const data = dataLines.join("\n");

  try {
    const parsed = JSON.parse(data);
    // Support both named SSE events and JSON events containing type.
    const type = parsed.type ?? eventName;
    if (!type) return null;
    if (type === "error") {
      throw new Error(
        parsed.message ?? "Genie couldn't complete your request."
      );
    }

    if (type === "conversation") {
      return null;
    }

    return {
      ...parsed,
      type,
    } as ChatStreamEvent;
  } catch (error) {
    if (error instanceof Error &&
        error.message !== "Unexpected end of JSON input" &&
        error.message !== "Genie couldn't complete your request.") {
      // Preserve application errors, including backend SSE errors.
      if (eventName === "error") throw error;
    }

    throw error;
  }
};

export const streamChatMessage = async ( payload: ChatRequest, callbacks: StreamCallbacks, signal?: AbortSignal,): Promise<void> => {
  const token = getAuthToken();
  if (!token) {
    throw new Error("Authentication required. Please log in.");
  }
  const response = await fetch( `${process.env.NEXT_PUBLIC_GENIE_API_URL}/api/v1/chat/stream`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        Accept: "text/event-stream",
      },
      body: JSON.stringify(payload),
      signal,
    },
  );

  if (!response.ok) {
    let errorMessage = "Unable to connect to Genie.";

    try {
      const errorData = await response.json();
      errorMessage =
        errorData.message ??
        errorData.error ??
        errorMessage;
    } catch {
      // Keep the default error message.
    }

    throw new Error(errorMessage);
  }

  if (!response.body) {
    throw new Error("Streaming is not supported by this response.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let receivedCompletion = false;

  const processFrame = (frame: string) => {
    if (!frame.trim()) return;

    const event = parseSSEFrame(frame);
    if (!event) return;
    if (event.type === "message_complete") {
      receivedCompletion = true;
    }
    callbacks.onEvent(event);
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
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
    if (!receivedCompletion) {
      throw new Error(
        "Genie streaming connection ended unexpectedly."
      );
    }
  } finally {
    reader.releaseLock();
  }
};
