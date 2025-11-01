import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing required environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

const airports = [
  { code: 'DAL', city: 'Dallas', country: 'USA', timezone: 'America/Chicago' },
  { code: 'HOU', city: 'Houston', country: 'USA', timezone: 'America/Chicago' },
  { code: 'AUS', city: 'Austin', country: 'USA', timezone: 'America/Chicago' },
  { code: 'SAT', city: 'San Antonio', country: 'USA', timezone: 'America/Chicago' },
  { code: 'DEN', city: 'Denver', country: 'USA', timezone: 'America/Denver' },
  { code: 'PHX', city: 'Phoenix', country: 'USA', timezone: 'America/Phoenix' },
  { code: 'LAX', city: 'Los Angeles', country: 'USA', timezone: 'America/Los_Angeles' },
  { code: 'SFO', city: 'San Francisco', country: 'USA', timezone: 'America/Los_Angeles' },
  { code: 'SEA', city: 'Seattle', country: 'USA', timezone: 'America/Los_Angeles' },
  { code: 'ORD', city: 'Chicago', country: 'USA', timezone: 'America/Chicago' },
  { code: 'JFK', city: 'New York', country: 'USA', timezone: 'America/New_York' },
  { code: 'MIA', city: 'Miami', country: 'USA', timezone: 'America/New_York' },
];

const airlines = ['American Airlines', 'United Airlines', 'Delta Air Lines', 'Southwest Airlines'];
const aircraftTypes = ['Boeing 737', 'Boeing 777', 'Airbus A320', 'Airbus A350'];

async function seed() {
  console.log('Starting seed...');

  console.log('Seeding airports...');
  for (const airport of airports) {
    const { error } = await supabase.from('airports').upsert(airport, { onConflict: 'code' });
    if (error && !error.message.includes('duplicate')) {
      console.error('Error seeding airport:', error);
    }
  }
  console.log(`Seeded ${airports.length} airports`);

  console.log('Seeding users...');
  const users = [
    {
      name: 'Admin User',
      email: 'admin@demo',
      role: 'ADMIN',
      password_hash: await bcrypt.hash('Pass@123', 10),
    },
    {
      name: 'Operations User',
      email: 'ops@demo',
      role: 'OPS',
      password_hash: await bcrypt.hash('Pass@123', 10),
    },
    {
      name: 'Customer User',
      email: 'customer@demo',
      role: 'CUSTOMER',
      password_hash: await bcrypt.hash('Pass@123', 10),
    },
  ];

  for (const user of users) {
    const { error } = await supabase.from('users').upsert(user, { onConflict: 'email' });
    if (error && !error.message.includes('duplicate')) {
      console.error('Error seeding user:', error);
    }
  }
  console.log(`Seeded ${users.length} users`);

  console.log('Seeding flights...');
  const today = new Date();
  const flights = [];

  const routes = [
    ['DAL', 'HOU', 1],
    ['DAL', 'AUS', 1.5],
    ['DAL', 'DEN', 2.5],
    ['HOU', 'AUS', 2],
    ['HOU', 'LAX', 3],
    ['AUS', 'PHX', 2],
    ['DEN', 'SFO', 2.5],
    ['LAX', 'SEA', 3],
    ['ORD', 'JFK', 2.5],
    ['MIA', 'JFK', 3],
  ];

  for (let day = 0; day < 7; day++) {
    for (const [from, to, duration] of routes) {
      for (let i = 0; i < 2; i++) {
        const departTime = new Date(today);
        departTime.setDate(today.getDate() + day);
        departTime.setHours(8 + i * 6, 0, 0, 0);

        const arriveTime = new Date(departTime);
        arriveTime.setHours(departTime.getHours() + Math.floor(duration as number));
        arriveTime.setMinutes(departTime.getMinutes() + ((duration as number) % 1) * 60);

        const airline = airlines[Math.floor(Math.random() * airlines.length)];
        const flightNo = `${airline.substring(0, 2).toUpperCase()}${1000 + Math.floor(Math.random() * 9000)}`;

        flights.push({
          flight_no: flightNo,
          airline,
          from_airport: from,
          to_airport: to,
          depart_at: departTime.toISOString(),
          arrive_at: arriveTime.toISOString(),
          aircraft_type: aircraftTypes[Math.floor(Math.random() * aircraftTypes.length)],
          base_fare: 100 + Math.floor(Math.random() * 400),
          seats_total: 180,
          seats_available: 150 + Math.floor(Math.random() * 30),
          status: 'ON_TIME',
        });
      }
    }
  }

  const { data: insertedFlights, error: flightsError } = await supabase
    .from('flights')
    .insert(flights)
    .select();

  if (flightsError) {
    console.error('Error seeding flights:', flightsError);
  } else {
    console.log(`Seeded ${insertedFlights?.length} flights`);

    console.log('Seeding fare rules and inventory...');
    const cabinClasses = ['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS', 'FIRST'];

    for (const flight of insertedFlights || []) {
      for (const cabin of cabinClasses) {
        await supabase.from('fare_rules').insert({
          flight_id: flight.id,
          cabin_class: cabin,
          fare_basis: `${cabin.charAt(0)}${Math.floor(Math.random() * 10)}`,
          baggage: cabin === 'ECONOMY' ? '1 checked bag' : '2 checked bags',
          change_fee: cabin === 'ECONOMY' ? 75 : 0,
          refund_policy: cabin === 'ECONOMY' ? 'Non-refundable' : 'Fully refundable',
        });

        await supabase.from('inventory').insert({
          flight_id: flight.id,
          cabin_class: cabin,
          seat_map: null,
        });
      }
    }
    console.log('Seeded fare rules and inventory');
  }

  console.log('Seed completed successfully!');
  console.log('\nTest Accounts:');
  console.log('Admin: admin@demo / Pass@123');
  console.log('Operations: ops@demo / Pass@123');
  console.log('Customer: customer@demo / Pass@123');
}

seed().catch(console.error);
