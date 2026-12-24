import api from "@/lib/api";

export interface Recommendation {
  dish: {
    id: string;
    externalId: string;
    name: string;
    imageUrl?: string;
    price: number;
    rating: number;
    vegType: "veg" | "nonveg" | "egg";
    jainFriendly: boolean;
    spiceLevel: number;
    prepMinutes: number;
  };
  restaurant: {
    id: string;
    externalId: string;
    name: string;
    city: string;
    cuisine: string;
    rating: number;
    imageUrl?: string;
    openHours: string;
    isOpen: boolean;
  };
  score: number;
}

export interface RecommendationResponse {
  context: {
    time: {
      timezone: string;
      localTime: string;
      hour: number;
      dayOfWeek: string;
      mealPeriod: string;
      greeting: string;
    };
    weather: {
      city: string;
      temperatureC: number;
      feelsLikeC: number;
      humidity: number;
      condition: string;
      category: string;
      weatherCode: number;
      windSpeed: number;
      rainfallMm: number;
      timezoneOffsetSeconds: number;
      observedAt: number;
    } | null;
    weatherUnavailable: boolean;
  };
  total: number;
  recommendations: Recommendation[];
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export async function getRecommendations(
  limit = 10
): Promise<RecommendationResponse> {
  const response = await api.get<ApiResponse<RecommendationResponse>>(
    "/api/v1/recommendations",
    {
      params: { limit },
    }
  );

  return response.data.data;
}
