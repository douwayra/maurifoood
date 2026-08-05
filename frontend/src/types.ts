export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'client' | 'restaurant_owner' | 'driver' | 'admin';
  cashback_balance?: number;
  loyalty_points?: number;
  saved_addresses?: string;
  saved_cards?: string;
}

export interface SavedAddress {
  id: number;
  label: string;
  address: string;
  district: string;
  latitude: number;
  longitude: number;
}

export interface SavedCard {
  id: number;
  brand: string;
  last4: string;
  expiry: string;
  holder: string;
}

export interface Coupon {
  id: number;
  code: string;
  discount_type: 'fixed' | 'percent';
  discount_value: number;
  min_order_value: number;
  expires_at: string | null;
}

export interface ChatMessage {
  id: number;
  order_id: number;
  sender_id: number;
  receiver_id: number;
  message: string;
  created_at: string;
  sender?: User;
  receiver?: User;
}

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  type: 'info' | 'status' | 'promo' | 'chat';
  read: boolean;
  created_at: string;
}

export interface Restaurant {
  id: number;
  user_id: number;
  slug: string;
  name: string;
  description: string;
  rating: number;
  reviews_count: number;
  delivery_time: string;
  distance: number;
  image: string;
  cover_image: string;
  category_ids: string[];
  latitude: number;
  longitude: number;
}

export interface MenuItem {
  id: number;
  restaurant_id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  popular: boolean;
  available: boolean;
}

export interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: number;
  order_number: string;
  customer_id: number | null;
  restaurant_id: number;
  driver_id: number | null;
  status: 'received' | 'preparing' | 'delivering' | 'delivered';
  subtotal: number;
  delivery_fee: number;
  total: number;
  district: string;
  customer_name: string;
  customer_phone: string;
  payment_status: 'pending' | 'paid' | 'failed';
  payment_method: 'bankily' | 'cash';
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  items?: OrderItem[];
  restaurant?: Restaurant;
  driver?: User;
}

export interface DriverLocation {
  id: number;
  driver_id: number;
  latitude: number;
  longitude: number;
  updated_at: string;
}

