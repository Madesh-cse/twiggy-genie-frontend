import axios from "axios";

const genieApi = axios.create({baseURL: process.env.NEXT_PUBLIC_GENIE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export interface ConversationSummary {
  conversationId: string;
  title: string;
  messageCount: number;
  lastActivityAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface ConversationDetails {
  conversationId: string;
  title: string;
  messages: ConversationMessage[];
  lastActivityAt: string;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

const getAuthToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return (localStorage.getItem("twiggy_token") ?? sessionStorage.getItem("twiggy_token"));
};

const getAuthHeaders = () => {
  const token = getAuthToken();
  if (!token) {
    throw new Error("Authentication required. Please log in.");
  }
  return {
    Authorization: `Bearer ${token}`,
  };
};

export const getConversations = async (): Promise< ConversationSummary[]> => {
  const response = await genieApi.get<ApiResponse<ConversationSummary[]>>("/api/v1/conversations",
    { headers: getAuthHeaders() },
  );

  return response.data.data;
};

export const getConversationDetails = async (conversationId: string,): Promise<ConversationDetails> => {
  const response = await genieApi.get<ApiResponse<ConversationDetails>>(
    `/api/v1/conversations/${encodeURIComponent(conversationId)}`,
    { headers: getAuthHeaders() },
  );

  return response.data.data;
};

export const deleteConversation = async (conversationId: string,): Promise<void> => {
  await genieApi.delete(
    `/api/v1/conversations/${encodeURIComponent(conversationId)}`,
    { headers: getAuthHeaders() },
  );
};
