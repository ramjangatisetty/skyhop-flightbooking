export type UserRole = 'ADMIN' | 'OPS' | 'CUSTOMER';

export type FlightStatus = 'ON_TIME' | 'DELAYED' | 'CANCELLED' | 'COMPLETED';

export type CabinClass = 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS' | 'FIRST';

export type BookingStatus = 'HOLD' | 'CONFIRMED' | 'CANCELLED';

export type PaymentStatus = 'INIT' | 'SUCCESS' | 'FAILED';

export interface Airport {
  code: string;
  city: string;
  country: string;
  timezone: string;
  created_at: string;
}

export interface Flight {
  id: string;
  flight_no: string;
  airline: string;
  from_airport: string;
  to_airport: string;
  depart_at: string;
  arrive_at: string;
  aircraft_type: string;
  base_fare: number;
  seats_total: number;
  seats_available: number;
  status: FlightStatus;
  created_at: string;
}

export interface FareRule {
  id: string;
  flight_id: string;
  cabin_class: CabinClass;
  fare_basis: string;
  baggage: string;
  change_fee: number;
  refund_policy: string;
  created_at: string;
}

export interface Inventory {
  id: string;
  flight_id: string;
  cabin_class: CabinClass;
  seat_map: Record<string, any> | null;
  created_at: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password_hash?: string;
  created_at: string;
}

export interface Passenger {
  first_name: string;
  last_name: string;
  date_of_birth: string;
  passport_number?: string;
  nationality?: string;
}

export interface Booking {
  id: string;
  pnr: string;
  user_id: string;
  passengers: Passenger[];
  flight_id: string;
  cabin_class: CabinClass;
  price: number;
  status: BookingStatus;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  booking_id: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  provider_response: Record<string, any> | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  meta: Record<string, any> | null;
  created_at: string;
}
