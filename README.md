# SkyHop - Flight Booking Platform

🚀 Enterprise-grade flight booking web application with a stunning, production-ready design. Built for demoing AI accelerators with clean architecture, testability, observability, and comprehensive seed data for easy demos.

**Brand Colors:** Cyan to Blue to Indigo gradient (Professional aviation theme)

## Tech Stack

- **Frontend**: Next.js 13 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes (REST)
- **Database**: Supabase (PostgreSQL)
- **Auth**: JWT for development (AWS Cognito ready)
- **Logging**: Pino
- **Testing**: Vitest + Playwright (starter)

## Features

### Public Features
- Flight search with filters (route, date, passengers, cabin class)
- Real-time availability checking
- Multi-passenger booking
- Mock payment processing
- Booking confirmation with PNR

### Customer Portal
- View all bookings
- Cancel bookings
- Booking history

### Admin Portal
- Dashboard with KPIs
- Flight management (CRUD)
- Fare rules management
- Audit log viewer
- User management

### Operations Portal
- View today's flights
- Update flight status (ON_TIME, DELAYED, CANCELLED)
- Adjust seat availability
- All changes audited

## Quick Start

### Prerequisites

- Node.js 18+
- Supabase account (database already provisioned)

### Installation

1. Clone the repository

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Fill in your Supabase credentials in `.env`:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

4. Run migrations (already applied via Supabase)

5. Seed the database:
```bash
npm run seed
```

6. Start the development server:
```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000)

## Demo

Run the full demo setup:
```bash
npm run demo
```

This will:
- Seed the database with airports, flights, and test users
- Display test account credentials
- Provide URLs for customer and admin portals

### Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@demo | Pass@123 |
| Operations | ops@demo | Pass@123 |
| Customer | customer@demo | Pass@123 |

## API Documentation

### Base URL
All API endpoints are versioned and available at: `/api/v1/`

### Authentication
Include JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

### Core Endpoints

#### Public Endpoints (No Auth Required)

**Search Flights**
```
GET /api/v1/flights/search?from=DAL&to=AUS&date=2025-11-20&cabin=ECONOMY&pax=1
```

**Get Flight Details**
```
GET /api/v1/flights/{id}
```

**Check Availability**
```
GET /api/v1/flights/{id}/availability
```

**Get Pricing Quote**
```
POST /api/v1/pricing/quote
Body: { flight_id, cabin_class, pax, promo_code? }
```

#### Auth Endpoints

**Sign In**
```
POST /api/v1/auth/signin
Body: { email, password }
```

**Sign Up**
```
POST /api/v1/auth/signup
Body: { name, email, password }
```

#### Customer Endpoints (Auth Required)

**Create Booking**
```
POST /api/v1/bookings
Body: { flight_id, cabin_class, passengers[] }
```

**Get My Bookings**
```
GET /api/v1/bookings
```

**Confirm Booking**
```
POST /api/v1/bookings/{id}/confirm
```

**Cancel Booking**
```
POST /api/v1/bookings/{id}/cancel
```

#### Admin Endpoints (Admin/Ops Role Required)

**List Flights**
```
GET /api/v1/admin/flights?limit=50&offset=0
```

**Create Flight**
```
POST /api/v1/admin/flights
```

**Update Flight**
```
PUT /api/v1/admin/flights/{id}
```

**Delete Flight**
```
DELETE /api/v1/admin/flights/{id}
```

**View Audit Logs**
```
GET /api/v1/admin/audit?limit=100&offset=0
```

#### Ops Endpoints (Admin/Ops Role Required)

**Get Today's Flights**
```
GET /api/v1/ops/flights/today
```

**Update Flight Status**
```
PUT /api/v1/ops/flights/{id}/status
Body: { status: "ON_TIME" | "DELAYED" | "CANCELLED" | "COMPLETED" }
```

### Health Check
```
GET /api/v1/health
```

### Response Format

**Success Response:**
```json
{
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 50,
    "total": 100
  }
}
```

**Error Response:**
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": { ... }
  }
}
```

## Database Schema

### Core Tables

- **airports**: Airport master data (IATA codes, cities, timezones)
- **flights**: Flight schedules and inventory
- **fare_rules**: Cabin class rules (baggage, change fees, refund policy)
- **inventory**: Seat maps per cabin class
- **users**: User accounts with roles (ADMIN, OPS, CUSTOMER)
- **bookings**: Passenger reservations with PNR
- **payments**: Payment records (mock provider)
- **audit_logs**: Complete audit trail of all actions

### Security

- Row Level Security (RLS) enabled on all tables
- Role-based access control
- Audit logging for all sensitive operations
- Secure password hashing (bcrypt)

## Architecture

### Clean Separation of Concerns

```
/src
  /types          - TypeScript types and DTOs
  /lib            - Utilities (auth, logger, middleware)
  /repositories   - Data access layer
  /context        - React contexts
/app
  /api/v1         - API route handlers
  /auth           - Auth pages
  /flights        - Flight search and booking
  /my-trips       - Customer portal
  /admin          - Admin portal
  /ops            - Operations portal
/scripts          - Database seeding
```

### Repository Pattern

All database access goes through repositories, making it easy to:
- Switch database providers
- Write unit tests
- Maintain consistent error handling
- Add caching layers

## Observability

### Logging

Structured logging with Pino:
- Request/response logging
- Error tracking
- Performance metrics
- Audit trail

### Health Endpoint

Monitor application health:
```bash
curl http://localhost:3000/api/v1/health
```

Returns database connectivity status and overall health.

### Audit Logs

All sensitive operations are logged:
- User actions (create, update, delete)
- Booking lifecycle (create, confirm, cancel)
- Flight modifications
- Status changes

## Testing

### Run Tests

```bash
npm run test
npm run test:e2e
```

### Test Coverage

- API contract tests
- Repository tests
- E2E booking flow (search → book → confirm)

## AWS Deployment Notes

### Lambda + API Gateway

The application is designed for serverless deployment:

1. **Environment Variables**: Configure in Lambda
2. **Database**: Use Supabase or RDS PostgreSQL
3. **Auth**: Switch to Cognito by setting environment variables
4. **Logging**: CloudWatch integration via Pino

### Cognito Integration

Set these environment variables to enable Cognito:

```
COGNITO_USER_POOL_ID=your-pool-id
COGNITO_CLIENT_ID=your-client-id
COGNITO_REGION=us-east-1
```

The application will automatically detect Cognito configuration and use OIDC for authentication.

## Development Commands

```bash
npm run dev         # Start development server
npm run build       # Build for production
npm run start       # Start production server
npm run lint        # Run ESLint
npm run typecheck   # Type check with TypeScript
npm run seed        # Seed database
npm run demo        # Full demo setup
```

## Sample Data

The seed script creates:

- **12 airports** across major US cities
- **140 flights** over the next 7 days
- **3 test users** (Admin, Ops, Customer)
- **Fare rules** for all cabin classes
- **Inventory** records for seat management

Routes include:
- DAL → HOU, AUS, DEN
- HOU → AUS, LAX
- AUS → PHX
- DEN → SFO
- LAX → SEA
- ORD → JFK
- MIA → JFK

## Promo Codes

For demo purposes, use promo code `DEMO10` for 10% discount.

## License

MIT
