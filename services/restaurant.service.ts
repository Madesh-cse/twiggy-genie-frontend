import api from "@/lib/api";

export interface Restaurant {
  _id: string;
  externalId: string;
  name: string;
  city: string;
  cuisine: string;
  description: string;
  imageUrl: string;
  lat: number;
  lng: number;
  rating: number;
  openHours: string;
  isOpen: boolean;
  priceBand: number;
}

export interface RestaurantPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface RestaurantSearchParams {
  city: string;
  cuisine?: string;
  vegOnly?: boolean;
  minRating?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sortBy?: "rating" | "priceBand" | "name";
  sortOrder?: "asc" | "desc";
}

interface RestaurantApiResponse {
  success: boolean;
  message: string;
  data: Restaurant[];
  pagination: RestaurantPagination;
}

export interface RestaurantSearchResult {
  restaurants: Restaurant[];
  pagination: RestaurantPagination;
}

export const searchRestaurants = async (params: RestaurantSearchParams): Promise<RestaurantSearchResult> => {
  const { data } = await api.get<RestaurantApiResponse>("/api/v1/restaurants",
    { params }
  );
  return {
    restaurants: data.data,
    pagination: data.pagination,
  };
};
