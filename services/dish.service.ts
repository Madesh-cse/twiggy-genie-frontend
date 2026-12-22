
import api from "@/lib/api";
import type { Restaurant } from "@/services/restaurant.service";
import type { UserProfile } from "@/services/profile.service";

export interface Dish {
  _id: string;
  externalId: string;
  restaurantId: string;
  name: string;
  imageUrl?: string;
  vegType: "veg" | "nonveg" | "egg";
  jainFriendly: boolean;
  spiceLevel: number;
  allergens: string[];
  price: number;
  prepMinutes: number;
  rating: number;
}

interface MenuApiResponse {
  success: boolean;
  message: string;
  data: {
    restaurant: {
      id: string;
      name: string;
      city: string;
      cuisine: string;
      rating: number;
      isOpen: boolean;
    };
    dishes: Dish[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
  };
}

export interface TrendingDish extends Dish {
  restaurantName: string;
  restaurantCuisine: string;
}

export interface PersonalizedDish extends TrendingDish {
  recommendationReason: string;
}

const allergenAliases: Record<string, string> = {
  peanuts: "peanut",
  milk: "dairy",
  eggs: "egg",
  tree_nuts: "tree_nut",
};

const normalizeAllergens = (allergens: string[]) =>
  allergens.map(
    (item) => allergenAliases[item.toLowerCase()] ?? item.toLowerCase()
  );

const matchesDiet = (dish: Dish, diet: UserProfile["diet"]) => {
  if (diet === "veg") return dish.vegType === "veg";
  if (diet === "eggetarian") return dish.vegType !== "nonveg";
  if (diet === "jain") {
    return dish.vegType === "veg" && dish.jainFriendly;
  }
  return true;
};

const fetchRestaurantDishes = async (
  restaurant: Restaurant,
  profile: UserProfile,
  limit = 10
): Promise<TrendingDish[]> => {
  const excludedAllergens = normalizeAllergens(profile.allergens);

  const { data } = await api.get<MenuApiResponse>(
    `/api/v1/restaurants/${restaurant.externalId}/menu`,
    {
      params: {
        limit,
        page: 1,
        sortBy: "rating",
        sortOrder: "desc",
        jainFriendly: profile.diet === "jain" ? true : undefined,
        excludeAllergens: excludedAllergens.join(",") || undefined,
      },
    }
  );

  return data.data.dishes
    .filter((dish) => matchesDiet(dish, profile.diet))
    .map((dish) => ({
      ...dish,
      restaurantName: restaurant.name,
      restaurantCuisine: restaurant.cuisine,
    }));
};

export const getTrendingDishes = async (
  restaurants: Restaurant[],
  profile: UserProfile
): Promise<TrendingDish[]> => {
  const results = await Promise.all(
    restaurants.slice(0, 4).map((restaurant) =>
      fetchRestaurantDishes(restaurant, profile)
    )
  );

  return results.flat().sort((a, b) => b.rating - a.rating).slice(0, 4);
};

export const getPersonalizedDishes = async (
  restaurants: Restaurant[],
  profile: UserProfile
): Promise<PersonalizedDish[]> => {
  const results = await Promise.all(
    restaurants.slice(0, 8).map((restaurant) =>
      fetchRestaurantDishes(restaurant, profile, 20)
    )
  );

  return results
    .flat()
    .filter((dish) => dish.price <= profile.budget)
    .sort((a, b) => {
      const scoreA = a.rating * 10 - a.price / profile.budget;
      const scoreB = b.rating * 10 - b.price / profile.budget;
      return scoreB - scoreA;
    })
    .slice(0, 4)
    .map((dish) => ({
      ...dish,
      recommendationReason:
        profile.diet === "jain"
          ? "Matches your Jain preference"
          : profile.diet === "veg"
            ? "Matches your vegetarian preference"
            : profile.diet === "eggetarian"
              ? "Matches your eggetarian preference"
              : "Selected within your budget",
    }));
};

export const addDishToCart = async (dishId: string) => {
  const { data } = await api.post("/api/v1/cart/items", {
    dishId,
    quantity: 1,
  });

  return data;
};
