import api from "@/lib/api";

export type DietType = "veg" | "jain" | "eggetarian" | "nonveg";

export interface UserProfile {
  diet: DietType;
  allergens: string[];
  city: string;
  address?: string;
  budget: number;
}

export interface CurrentUser {
  _id: string;
  name: string;
  email: string;
  profile: UserProfile;
}

interface ProfileApiResponse {
  success: boolean;
  message: string;
  data: CurrentUser;
}

export const getCurrentUser = async (): Promise<CurrentUser> => {
  const { data } = await api.get<ProfileApiResponse>("/api/v1/auth/me" );
  return data.data;
};
