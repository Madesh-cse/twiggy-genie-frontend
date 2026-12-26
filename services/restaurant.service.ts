
import api from "@/lib/api";

export interface Restaurant {
  id: string;
  name: string;
  imageUrl?: string;
  description: string;
  city: string;
  cuisine: string;
  rating: number;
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
  sortBy?: "rating" | "price" | "name";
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

export const searchRestaurants = async ( params: RestaurantSearchParams): Promise<RestaurantSearchResult> => {
  const { data } = await api.get<RestaurantApiResponse>(
    "/api/v1/restaurants",
    { params }
  );

  return {
    restaurants: data.data,
    pagination: data.pagination,
  };
};