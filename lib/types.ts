export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  meta?: { total: number };
}

export interface User {
  id: string;
  email: string;
  phone: string;
  name: string;
  role: "rider" | "driver" | "admin";
  status: "active" | "suspended" | "deactivated";
  avatar_url: string;
  created_at: string;
  updated_at: string;
}

export interface DriverProfile {
  id: string;
  user_id: string;
  license_number: string;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year: number;
  vehicle_plate: string;
  vehicle_color: string;
  capacity: number;
  bg_check_status: "pending" | "approved" | "rejected" | "suspended";
  rating_avg: number;
  rating_count: number;
  verified_at: string | null;
  created_at: string;
}

export interface Ride {
  id: string;
  rider_id: string;
  batch_id: string | null;
  status: string;
  pickup_lat: number;
  pickup_lng: number;
  pickup_addr: string;
  dropoff_lat: number;
  dropoff_lng: number;
  dropoff_addr: string;
  fare_amount: number;
  is_round_trip: boolean;
  created_at: string;
  matched_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
}

export interface RideStats {
  rides_today: number;
  rides_week: number;
  revenue_today: number;
  active_rides: number;
  avg_passengers_per_batch: number;
}

export interface Transaction {
  id: string;
  ride_id: string;
  user_id: string;
  type: string;
  amount: number;
  status: string;
  stripe_id: string;
  created_at: string;
}

export interface PricingZone {
  id: string;
  name: string;
  surcharge: number;
  center_lat: number;
  center_lng: number;
  radius_meters: number;
  active: boolean;
}

export interface PromoCode {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  max_uses: number;
  used_count: number;
  active: boolean;
  expires_at: string | null;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}
