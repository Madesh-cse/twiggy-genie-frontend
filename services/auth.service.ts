import api from "@/lib/api";

export type DietType =| "veg"| "jain"| "eggetarian"| "nonveg";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  profile: {
    diet: DietType;
    allergens: string[];
    city: string;
    address?: string;
    budget: number;
  };
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  profile: {
    diet: DietType;
    allergens: string[];
    city: string;
    address?: string;
    budget: number;
  };
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface LoginResponse {
  token: string;
  user: User;
}

export const registerUser = async ( payload: RegisterPayload): Promise<User> => {
  const response = await api.post<ApiResponse<User>>("/api/v1/auth/register",payload);
  return response.data.data;
};

export const loginUser = async (payload: LoginPayload): Promise<LoginResponse> => {
  const response = await api.post<ApiResponse<LoginResponse>>("/api/v1/auth/login", payload);
  return response.data.data;
};

export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get<ApiResponse<User>>("/api/v1/auth/me");
  return response.data.data;
};
