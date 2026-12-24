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
