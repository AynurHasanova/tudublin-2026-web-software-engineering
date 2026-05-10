# Wireframes

## Index / Home
![Customer Dashboard](screenshots/customer-dashboard.png)

## Login
![Customer Dashboard Filter](screenshots/customer-dashboard-filter.png)

## Register
![Customer Recent Orders](screenshots/customer-dashboard-recent-orders.png)

## Customer Product Card
![Customer Product Card](screenshots/customer-dashboard-card.png)

## Manager Dashboard
![Manager Dashboard](screenshots/manager-dashboard.png)

## Manager Status Update
![Manager Status Update](screenshots/manager-dashboard-status-update.png)

## Backend

Authentication follows the NextAuth.js App Router pattern, aligned with the design files.

Additional flow documentation:

- [End-to-End Flows](docs/end-to-end-flows.md)

### Setup

1. Copy `.env.example` to `.env`
2. Set `MONGO_URI` and `AUTH_SECRET`
3. Install dependencies
4. Seed demo data
5. Start Next.js

```bash
npm install
npm run seed
npm run dev
```

Full wipe plus reseed:

```bash
npm run seed -- --reset
```

If you want to seed from the running Docker app container instead of the host:

```bash
docker compose exec app npm run seed
docker compose exec app npm run seed -- --reset
```

### Docker

Run the production-like app and MongoDB with Docker Compose:

```bash
docker compose up --build
```

Services:

- Next.js app: `http://localhost:3000`
- MongoDB: `mongodb://localhost:27017/quickbites`

For the development server inside Docker:

```bash
docker compose --profile dev up --build app-dev mongo
```

Dev service:

- Next.js dev app: `http://localhost:3001`

### Auth Files

- `auth.config.js`
- `auth.js`
- `middleware.js`
- `app/api/auth/[...nextauth]/route.js`

### API Routes

- `POST /api/auth/register`
- `GET /api/products`
- `GET /api/orders`
- `POST /api/orders`
- `GET /api/manager/orders`

### Quick API Test Flow

Register a customer:

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Aidan Example","email":"aidan@example.com","password":"secret123"}'
```

Protected routes use the standard NextAuth credentials session flow, so after registration either:

- sign in from the UI, or
- test via NextAuth's credentials endpoints and session cookies

### Seeded Demo Credentials

- Manager: `manager@quickbites.com` / `manager123`
- Customer: `customer@quickbites.com` / `customer123`
- Extra customers for manager demo rows: `nara@quickbites.com` / `customer123`, `mike@quickbites.com` / `customer123`

Seed modes:

- `npm run seed`: safe refresh of seeded users/products and fresh seeded orders for demo customers
- `npm run seed -- --reset`: deletes all users, products, and orders, then recreates the demo dataset
