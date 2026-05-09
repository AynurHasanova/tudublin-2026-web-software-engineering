# Wireframes

## Index / Home
![Index Page](screenshots/index-page.png)

## Login
![Login](screenshots/login-page.png)

## Register
![Register](screenshots/register-page.png)

## Customer Dashboard
![Customer Dashboard](screenshots/customer-dashboard.png)

## Manager Dashboard
![Manager Dashboard](screenshots/manager-dashboard.png)

## Backend

Authentication follows the NextAuth.js App Router pattern, aligned with the design files.

### Setup

1. Copy `.env.example` to `.env`
2. Set `MONGO_URI` and `AUTH_SECRET`
3. Install dependencies and start Next.js

```bash
npm install
npm run dev
```

### Docker

Run the app and MongoDB with Docker Compose:

```bash
docker compose up --build
```

Services:

- Next.js app: `http://localhost:3000`
- MongoDB: `mongodb://localhost:27017/quickbites`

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

- sign in from the UI once the login page is wired, or
- test via NextAuth's credentials endpoints and session cookies
