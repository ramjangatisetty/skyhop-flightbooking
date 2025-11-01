import { z } from 'zod';

export const FlightSearchSchema = z.object({
  from: z.string().length(3, 'Airport code must be 3 characters'),
  to: z.string().length(3, 'Airport code must be 3 characters'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
  return_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format').optional(),
  trip_type: z.enum(['ONE_WAY', 'ROUND_TRIP']).optional().default('ONE_WAY'),
  cabin: z.enum(['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST']).optional(),
  pax: z.number().int().min(1).max(9).optional(),
});

export const PassengerSchema = z.object({
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  date_of_birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  passport_number: z.string().optional(),
  nationality: z.string().optional(),
});

export const CreateBookingSchema = z.object({
  flight_id: z.string().uuid(),
  return_flight_id: z.string().uuid().optional(),
  cabin_class: z.enum(['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST']),
  passengers: z.array(PassengerSchema).min(1).max(9),
});

export const PricingQuoteSchema = z.object({
  flight_id: z.string().uuid(),
  return_flight_id: z.string().uuid().optional(),
  cabin_class: z.enum(['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST']),
  pax: z.number().int().min(1).max(9),
  promo_code: z.string().optional(),
});

export const SignInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const SignUpSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['CUSTOMER']).optional(),
});

export const CreateFlightSchema = z.object({
  flight_no: z.string().min(2),
  airline: z.string().min(2),
  from_airport: z.string().length(3),
  to_airport: z.string().length(3),
  depart_at: z.string().datetime(),
  arrive_at: z.string().datetime(),
  aircraft_type: z.string().min(2),
  base_fare: z.number().positive(),
  seats_total: z.number().int().positive(),
  seats_available: z.number().int().min(0),
  status: z.enum(['ON_TIME', 'DELAYED', 'CANCELLED', 'COMPLETED']).optional(),
});

export const UpdateFlightSchema = CreateFlightSchema.partial();

export const UpdateFlightStatusSchema = z.object({
  status: z.enum(['ON_TIME', 'DELAYED', 'CANCELLED', 'COMPLETED']),
});

export const UpdateSeatsSchema = z.object({
  seats_available: z.number().int().min(0),
});

export const CreateAirportSchema = z.object({
  code: z.string().length(3),
  city: z.string().min(1),
  country: z.string().min(1),
  timezone: z.string().min(1),
});

export const UpdateUserRoleSchema = z.object({
  role: z.enum(['ADMIN', 'OPS', 'CUSTOMER']),
});

export type FlightSearchDTO = z.infer<typeof FlightSearchSchema>;
export type CreateBookingDTO = z.infer<typeof CreateBookingSchema>;
export type PricingQuoteDTO = z.infer<typeof PricingQuoteSchema>;
export type SignInDTO = z.infer<typeof SignInSchema>;
export type SignUpDTO = z.infer<typeof SignUpSchema>;
export type CreateFlightDTO = z.infer<typeof CreateFlightSchema>;
export type UpdateFlightDTO = z.infer<typeof UpdateFlightSchema>;
