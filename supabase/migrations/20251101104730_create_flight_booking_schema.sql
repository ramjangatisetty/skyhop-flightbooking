/*
  # Flight Booking System Database Schema

  ## Overview
  Complete schema for an enterprise flight booking platform with airports, flights, 
  fare rules, inventory, users, bookings, payments, and audit logging.

  ## 1. New Tables

  ### airports
  - `code` (varchar(3), primary key) - IATA airport code (e.g., DAL, AUS)
  - `city` (text) - City name
  - `country` (text) - Country name
  - `timezone` (text) - Timezone identifier (e.g., America/Chicago)
  - `created_at` (timestamptz) - Record creation timestamp

  ### flights
  - `id` (uuid, primary key) - Unique flight identifier
  - `flight_no` (text) - Flight number (e.g., AA1234)
  - `airline` (text) - Airline name
  - `from_airport` (varchar(3)) - Departure airport code (FK to airports)
  - `to_airport` (varchar(3)) - Arrival airport code (FK to airports)
  - `depart_at` (timestamptz) - Scheduled departure time
  - `arrive_at` (timestamptz) - Scheduled arrival time
  - `aircraft_type` (text) - Aircraft model (e.g., Boeing 737)
  - `base_fare` (numeric) - Base ticket price
  - `seats_total` (integer) - Total available seats
  - `seats_available` (integer) - Current available seats
  - `status` (text) - Flight status (ON_TIME, DELAYED, CANCELLED, COMPLETED)
  - `created_at` (timestamptz) - Record creation timestamp

  ### fare_rules
  - `id` (uuid, primary key) - Unique fare rule identifier
  - `flight_id` (uuid) - Associated flight (FK to flights)
  - `cabin_class` (text) - Cabin class (ECONOMY, PREMIUM_ECONOMY, BUSINESS, FIRST)
  - `fare_basis` (text) - Fare basis code
  - `baggage` (text) - Baggage allowance description
  - `change_fee` (numeric) - Fee for changing booking
  - `refund_policy` (text) - Refund policy description
  - `created_at` (timestamptz) - Record creation timestamp

  ### inventory
  - `id` (uuid, primary key) - Unique inventory identifier
  - `flight_id` (uuid) - Associated flight (FK to flights)
  - `cabin_class` (text) - Cabin class
  - `seat_map` (jsonb) - Seat configuration and availability
  - `created_at` (timestamptz) - Record creation timestamp

  ### users
  - `id` (uuid, primary key) - Unique user identifier (linked to auth.users)
  - `name` (text) - Full name
  - `email` (text, unique) - Email address
  - `role` (text) - User role (ADMIN, OPS, CUSTOMER)
  - `created_at` (timestamptz) - Record creation timestamp

  ### bookings
  - `id` (uuid, primary key) - Unique booking identifier
  - `pnr` (text, unique) - Passenger Name Record (6-character code)
  - `user_id` (uuid) - Associated user (FK to users)
  - `passengers` (jsonb) - Array of passenger details
  - `flight_id` (uuid) - Associated flight (FK to flights)
  - `cabin_class` (text) - Booked cabin class
  - `price` (numeric) - Total booking price
  - `status` (text) - Booking status (HOLD, CONFIRMED, CANCELLED)
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### payments
  - `id` (uuid, primary key) - Unique payment identifier
  - `booking_id` (uuid) - Associated booking (FK to bookings)
  - `amount` (numeric) - Payment amount
  - `currency` (text) - Currency code (e.g., USD)
  - `status` (text) - Payment status (INIT, SUCCESS, FAILED)
  - `provider_response` (jsonb) - Mock payment provider response
  - `created_at` (timestamptz) - Record creation timestamp

  ### audit_logs
  - `id` (uuid, primary key) - Unique audit log identifier
  - `actor_user_id` (uuid) - User who performed the action
  - `action` (text) - Action performed (e.g., CREATE_BOOKING, UPDATE_FLIGHT)
  - `entity_type` (text) - Type of entity affected
  - `entity_id` (uuid) - ID of affected entity
  - `meta` (jsonb) - Additional metadata about the action
  - `created_at` (timestamptz) - Action timestamp

  ## 2. Security
  - Enable RLS on all tables
  - ADMIN role: Full access to all tables
  - OPS role: Read/write flights, inventory; read-only bookings
  - CUSTOMER role: Read flights/airports; create/read own bookings
  - Public: Read-only access to airports and flights for search
*/

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Airports table
CREATE TABLE IF NOT EXISTS airports (
  code VARCHAR(3) PRIMARY KEY,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  timezone TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Flights table
CREATE TABLE IF NOT EXISTS flights (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  flight_no TEXT NOT NULL,
  airline TEXT NOT NULL,
  from_airport VARCHAR(3) NOT NULL REFERENCES airports(code),
  to_airport VARCHAR(3) NOT NULL REFERENCES airports(code),
  depart_at TIMESTAMPTZ NOT NULL,
  arrive_at TIMESTAMPTZ NOT NULL,
  aircraft_type TEXT NOT NULL,
  base_fare NUMERIC(10,2) NOT NULL,
  seats_total INTEGER NOT NULL,
  seats_available INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'ON_TIME',
  created_at TIMESTAMPTZ DEFAULT now(),
  CHECK (seats_available >= 0),
  CHECK (seats_available <= seats_total),
  CHECK (status IN ('ON_TIME', 'DELAYED', 'CANCELLED', 'COMPLETED'))
);

-- Fare rules table
CREATE TABLE IF NOT EXISTS fare_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  flight_id UUID NOT NULL REFERENCES flights(id) ON DELETE CASCADE,
  cabin_class TEXT NOT NULL,
  fare_basis TEXT NOT NULL,
  baggage TEXT NOT NULL,
  change_fee NUMERIC(10,2) NOT NULL DEFAULT 0,
  refund_policy TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  CHECK (cabin_class IN ('ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST'))
);

-- Inventory table
CREATE TABLE IF NOT EXISTS inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  flight_id UUID NOT NULL REFERENCES flights(id) ON DELETE CASCADE,
  cabin_class TEXT NOT NULL,
  seat_map JSONB,
  created_at TIMESTAMPTZ DEFAULT now(),
  CHECK (cabin_class IN ('ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST')),
  UNIQUE(flight_id, cabin_class)
);

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'CUSTOMER',
  password_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  CHECK (role IN ('ADMIN', 'OPS', 'CUSTOMER'))
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pnr TEXT UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id),
  passengers JSONB NOT NULL,
  flight_id UUID NOT NULL REFERENCES flights(id),
  cabin_class TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'HOLD',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CHECK (cabin_class IN ('ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST')),
  CHECK (status IN ('HOLD', 'CONFIRMED', 'CANCELLED'))
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES bookings(id),
  amount NUMERIC(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'INIT',
  provider_response JSONB,
  created_at TIMESTAMPTZ DEFAULT now(),
  CHECK (status IN ('INIT', 'SUCCESS', 'FAILED'))
);

-- Audit logs table
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_user_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  meta JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_flights_route ON flights(from_airport, to_airport);
CREATE INDEX IF NOT EXISTS idx_flights_depart ON flights(depart_at);
CREATE INDEX IF NOT EXISTS idx_flights_status ON flights(status);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_pnr ON bookings(pnr);
CREATE INDEX IF NOT EXISTS idx_bookings_flight ON bookings(flight_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor ON audit_logs(actor_user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type, entity_id);

-- Enable Row Level Security
ALTER TABLE airports ENABLE ROW LEVEL SECURITY;
ALTER TABLE flights ENABLE ROW LEVEL SECURITY;
ALTER TABLE fare_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for airports (public read)
CREATE POLICY "Public can view airports"
  ON airports FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Admins can manage airports"
  ON airports FOR ALL
  TO authenticated
  USING ((SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN')
  WITH CHECK ((SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

-- RLS Policies for flights (public read, admin/ops write)
CREATE POLICY "Public can view flights"
  ON flights FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Admins can manage flights"
  ON flights FOR ALL
  TO authenticated
  USING ((SELECT role FROM users WHERE id = auth.uid()) IN ('ADMIN', 'OPS'))
  WITH CHECK ((SELECT role FROM users WHERE id = auth.uid()) IN ('ADMIN', 'OPS'));

-- RLS Policies for fare_rules (public read, admin write)
CREATE POLICY "Public can view fare rules"
  ON fare_rules FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Admins can manage fare rules"
  ON fare_rules FOR ALL
  TO authenticated
  USING ((SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN')
  WITH CHECK ((SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

-- RLS Policies for inventory (public read, admin/ops write)
CREATE POLICY "Public can view inventory"
  ON inventory FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Admins and ops can manage inventory"
  ON inventory FOR ALL
  TO authenticated
  USING ((SELECT role FROM users WHERE id = auth.uid()) IN ('ADMIN', 'OPS'))
  WITH CHECK ((SELECT role FROM users WHERE id = auth.uid()) IN ('ADMIN', 'OPS'));

-- RLS Policies for users (users can view own data, admins can manage all)
CREATE POLICY "Users can view own data"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

CREATE POLICY "Admins can manage users"
  ON users FOR ALL
  TO authenticated
  USING ((SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN')
  WITH CHECK ((SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN');

-- RLS Policies for bookings (users can view/create own, admin/ops can view all)
CREATE POLICY "Users can view own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id 
    OR (SELECT role FROM users WHERE id = auth.uid()) IN ('ADMIN', 'OPS')
  );

CREATE POLICY "Authenticated users can create bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id 
    OR (SELECT role FROM users WHERE id = auth.uid()) IN ('ADMIN', 'OPS')
  )
  WITH CHECK (
    auth.uid() = user_id 
    OR (SELECT role FROM users WHERE id = auth.uid()) IN ('ADMIN', 'OPS')
  );

-- RLS Policies for payments (users can view own, admin can view all)
CREATE POLICY "Users can view own payments"
  ON payments FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM bookings WHERE bookings.id = payments.booking_id AND bookings.user_id = auth.uid())
    OR (SELECT role FROM users WHERE id = auth.uid()) = 'ADMIN'
  );

CREATE POLICY "System can create payments"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM bookings WHERE bookings.id = payments.booking_id AND bookings.user_id = auth.uid())
    OR (SELECT role FROM users WHERE id = auth.uid()) IN ('ADMIN', 'OPS')
  );

-- RLS Policies for audit_logs (admin and ops can view all)
CREATE POLICY "Admins and ops can view audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING ((SELECT role FROM users WHERE id = auth.uid()) IN ('ADMIN', 'OPS'));

CREATE POLICY "All authenticated users can create audit logs"
  ON audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);