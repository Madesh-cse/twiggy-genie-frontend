import api from "@/lib/api";

export interface CartDish {
  _id: string;
  name: string;
  vegType: "veg" | "nonveg" | "egg";
  jainFriendly: boolean;
  allergens: string[];
  price: number;
  rating: number;
}

export interface CartItem {
  dish: CartDish | string;
  name: string;
  price: number;
  quantity: number;
}

export interface CartRestaurant {
  _id: string;
  name: string;
  city: string;
  cuisine: string;
  rating: number;
  isOpen: boolean;
}

export interface Cart {
  _id?: string;
  restaurant: CartRestaurant | null;
  items: CartItem[];
  subtotal: number;
  totalItems: number;
}

interface CartApiResponse {
  success: boolean;
  message: string;
  data: Cart;
}

export const CART_UPDATED_EVENT = "twiggy:cart-updated";

const notifyCartUpdated = (cart: Cart) => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(CART_UPDATED_EVENT, {
        detail: cart,
      })
    );
  }
};

export const getCart = async (): Promise<Cart> => {
  const { data } = await api.get<CartApiResponse>("/api/v1/cart");
  return data.data;
};

export const addCartItem = async (dishId: string,quantity = 1): Promise<Cart> => {
  const { data } = await api.post<CartApiResponse>("/api/v1/cart/items", {dishId,quantity, });
  notifyCartUpdated(data.data);
  return data.data;
};

export const updateCartItem = async (dishId: string,quantity: number): Promise<Cart> => {
  const { data } = await api.patch<CartApiResponse>(`/api/v1/cart/items/${dishId}`,{ quantity } );
  notifyCartUpdated(data.data);
  return data.data;
};

export const removeCartItem = async (dishId: string): Promise<Cart> => {
  const { data } = await api.delete<CartApiResponse>(`/api/v1/cart/items/${dishId}`);
  notifyCartUpdated(data.data);
  return data.data;
};

export const clearCart = async (): Promise<Cart> => {
  const { data } = await api.delete<CartApiResponse>("/api/v1/cart");
    notifyCartUpdated(data.data);
  return data.data;
};



export const switchRestaurantAndAddItem = async ( dishId: string, quantity = 1): Promise<Cart> => {
  await clearCart();
  return addCartItem(dishId, quantity);
};


