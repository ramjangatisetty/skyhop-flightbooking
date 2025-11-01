import { NextRequest } from 'next/server';
import { successResponse, errorResponse } from '@/lib/response';
import { FlightRepository, BookingRepository, UserRepository } from '@/repositories';
import { generatePNR } from '@/lib/pnr-generator';
import { logger } from '@/lib/logger';

const AIRPORTS = ['JFK', 'LAX', 'ORD', 'DFW', 'DEN', 'SFO', 'SEA', 'LAS', 'MIA', 'ATL'];
const CABIN_CLASSES = ['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST'];
const FIRST_NAMES = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa'];
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];

function randomElement<T>(array: readonly T[] | T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function randomDate(daysAhead: number): string {
  const date = new Date();
  date.setDate(date.getDate() + Math.floor(Math.random() * daysAhead));
  return date.toISOString().split('T')[0];
}

async function generateFakeSearch(flightRepo: FlightRepository) {
  const from = randomElement(AIRPORTS);
  let to = randomElement(AIRPORTS);
  while (to === from) {
    to = randomElement(AIRPORTS);
  }

  const date = randomDate(30);

  try {
    await flightRepo.search({ from, to, date });
    return { type: 'search', from, to, date, success: true };
  } catch (error) {
    return { type: 'search', from, to, date, success: false };
  }
}

async function generateFakeBooking(
  flightRepo: FlightRepository,
  bookingRepo: BookingRepository,
  userRepo: UserRepository
) {
  try {
    const users = await userRepo.findAll();
    if (users.length === 0) {
      return { type: 'booking', success: false, reason: 'no_users' };
    }

    const user = randomElement(users);
    const flights = await flightRepo.findAll();

    if (flights.length === 0) {
      return { type: 'booking', success: false, reason: 'no_flights' };
    }

    const availableFlights = flights.filter(f => f.seats_available > 0);
    if (availableFlights.length === 0) {
      return { type: 'booking', success: false, reason: 'no_seats' };
    }

    const flight = randomElement(availableFlights);
    const cabin = randomElement(CABIN_CLASSES) as 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS' | 'FIRST';
    const pax = Math.floor(Math.random() * 3) + 1;

    if (flight.seats_available < pax) {
      return { type: 'booking', success: false, reason: 'insufficient_seats' };
    }

    const passengers = Array.from({ length: pax }, () => ({
      first_name: randomElement(FIRST_NAMES),
      last_name: randomElement(LAST_NAMES),
      date_of_birth: '1990-01-01',
      passport_number: `P${Math.floor(Math.random() * 100000000)}`,
      nationality: 'US',
    }));

    const price = flight.base_fare * pax * 1.15;
    const pnr = generatePNR();

    await bookingRepo.create({
      pnr,
      user_id: user.id,
      passengers,
      flight_id: flight.id,
      cabin_class: cabin,
      price,
      status: 'CONFIRMED',
    });

    await flightRepo.updateSeatsAvailable(flight.id, flight.seats_available - pax);

    return {
      type: 'booking',
      success: true,
      pnr,
      flight: `${flight.flight_no} ${flight.from_airport}-${flight.to_airport}`,
      pax,
    };
  } catch (error) {
    return { type: 'booking', success: false, reason: 'error', error: String(error) };
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { count = 10, type = 'mixed' } = body;

    if (count > 100) {
      return errorResponse('LIMIT_EXCEEDED', 'Maximum 100 operations per request', 400);
    }

    const flightRepo = new FlightRepository();
    const bookingRepo = new BookingRepository();
    const userRepo = new UserRepository();

    const results = [];
    let searchCount = 0;
    let bookingCount = 0;

    for (let i = 0; i < count; i++) {
      let operation;

      if (type === 'search') {
        operation = await generateFakeSearch(flightRepo);
        searchCount++;
      } else if (type === 'booking') {
        operation = await generateFakeBooking(flightRepo, bookingRepo, userRepo);
        bookingCount++;
      } else {
        const rand = Math.random();
        if (rand < 0.7) {
          operation = await generateFakeSearch(flightRepo);
          searchCount++;
        } else {
          operation = await generateFakeBooking(flightRepo, bookingRepo, userRepo);
          bookingCount++;
        }
      }

      results.push(operation);

      await new Promise(resolve => setTimeout(resolve, 10));
    }

    const summary = {
      total: count,
      searches: searchCount,
      bookings: bookingCount,
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
    };

    logger.info(summary, 'Demo load generation completed');

    return successResponse({
      summary,
      operations: results,
    });
  } catch (error) {
    logger.error({ error }, 'Demo load generation error');
    return errorResponse('LOAD_GENERATION_ERROR', 'Failed to generate demo load', 500);
  }
}

export async function GET(req: NextRequest) {
  return successResponse({
    endpoint: '/api/v1/internal/demo/load',
    description: 'Generate fake telemetry and load for dashboard population',
    usage: {
      method: 'POST',
      body: {
        count: 'number (1-100, default: 10)',
        type: 'string ("search" | "booking" | "mixed", default: "mixed")',
      },
      example: {
        count: 50,
        type: 'mixed',
      },
    },
    note: 'This endpoint generates fake searches and bookings for demo purposes',
  });
}
