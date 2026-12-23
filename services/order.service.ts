import api from "@/lib/api";

export type OrderStatus =| "PLACED"| "ACCEPTED"| "PREPARING"| "OUT_FOR_DELIVERY"| "DELIVERED"| "CANCELLED";

export interface OrderRestaurant {
  _id: string;
  name: string;
  city: string;
  cuisine: string;
  imageUrl?: string;
}

export interface OrderItem {
  dish: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export interface OrderPricing {
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
}

export interface Order {
  _id: string;
  restaurant: OrderRestaurant;
  items: OrderItem[];
  pricing: OrderPricing;
  status: OrderStatus;
  estimatedDeliveryMinutes: number;
  deliveryAddress: {
    address: string;
    city: string;
  };
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderPagination {
  currentPage: number;
  totalPages: number;
  totalOrders: number;
  limit: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface OrderHistoryResponse {
  success: boolean;
  message: string;
  data: Order[];
  pagination: OrderPagination;
}

interface OrderDetailsResponse {
  success: boolean;
  message: string;
  data: Order;
}


export interface OrderPreview {
  confirmationId: string;
  restaurant: {
    id: string;
    name: string;
    city: string;
    cuisine: string;
  };
  items: OrderItem[];
  deliveryAddress: {
    address: string;
    city: string;
  };
  pricing: OrderPricing;
  estimatedDeliveryMinutes: number;
  requiresAdditionalConfirmation: boolean;
  expiresAt: string;
  message: string;
}


export interface OrderPreviewInput {
  deliveryAddress?: string;
}

interface OrderPreviewResponse {
  success: boolean;
  message: string;
  data: OrderPreview;
}

export interface PlaceOrderInput {
  confirmationId: string;
  confirmHighValue: boolean;
  deliveryAddress?: string;
}

interface PlaceOrderResponse {
  success: boolean;
  message: string;
  data: Order;
}

export interface TrackingStep {
  status: OrderStatus;
  completed: boolean;
  current: boolean;
}

export interface OrderTracking {
  orderId: string;
  status: OrderStatus;
  restaurant: OrderRestaurant;
  items: OrderItem[];
  pricing: OrderPricing;
  deliveryAddress: {
    address: string;
    city: string;
  };
  estimatedDeliveryMinutes: number;
  steps: TrackingStep[];
  isCancelled: boolean;
  isDelivered: boolean;
  createdAt: string;
  updatedAt: string;
}

interface OrderTrackingResponse {
  success: boolean;
  message: string;
  data: OrderTracking;
}

export interface CancelOrderInput {
  reason: string;
}

export const getOrderHistory = async (page = 1,limit = 10): Promise<OrderHistoryResponse> => {
  const { data } = await api.get<OrderHistoryResponse>("/api/v1/orders", {params: { page, limit },});
  return data;
};

export const getOrderById = async (orderId: string): Promise<Order> => {
  const { data } = await api.get<OrderDetailsResponse>(`/api/v1/orders/${orderId}` );
  return data.data;
};

export const previewOrder = async (input: OrderPreviewInput = {}): Promise<OrderPreview> => {
  const { data } = await api.post<OrderPreviewResponse>("/api/v1/orders/preview",input);
  return data.data;
};

export const placeOrder = async ( input: PlaceOrderInput): Promise<Order> => {
  const { data } = await api.post<PlaceOrderResponse>( "/api/v1/orders", input);
  return data.data;
};

export const getOrderTracking = async ( orderId: string): Promise<OrderTracking> => {
  const { data } = await api.get<OrderTrackingResponse>( `/api/v1/orders/${orderId}/track`);
  return data.data;
};


export const cancelOrder = async ( orderId: string, input: CancelOrderInput): Promise<Order> => {
  const { data } = await api.patch<{
    success: boolean;
    message: string;
    data: Order;
  }>(`/api/v1/orders/${orderId}/cancel`, input);

  return data.data;
};