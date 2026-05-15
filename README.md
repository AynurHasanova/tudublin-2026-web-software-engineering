# QuickBites Sandwich Ordering App

QuickBites is a full stack ordering application built with Next.js, React, NextAuth, MongoDB, and Mongoose. The app lets customers register, log in, browse products from the database, add items to a cart, and place an order. A manager can log in separately and view all orders, total orders, total revenue, average order value, and update order statuses.

The project was built for the Web Software Engineering CA. I kept the app focused on the main customer and manager flows from the brief.

## Main Features

- Customer registration and login
- Separate customer and manager dashboards
- Products loaded from MongoDB
- Cart with quantity controls, order review, and checkout total
- Recent orders shown to the customer after checkout
- Manager order table with total orders and total revenue
- Manager status updates for placed, preparing, delivered, and cancelled orders
- Playwright browser tests stored in the `test/` folder

## Screenshots

### Customer Dashboard

![Customer Dashboard](screenshots/customer-dashboard.png)

### Customer Search

![Customer Dashboard Filter](screenshots/customer-dashboard-filter.png)

### Recent Orders

![Customer Recent Orders](screenshots/customer-dashboard-recent-orders.png)

### Customer Product Card

![Customer Product Card](screenshots/customer-dashboard-card.png)

### Manager Dashboard

![Manager Dashboard](screenshots/manager-dashboard.png)

### Manager Status Update

![Manager Status Update](screenshots/manager-dashboard-status-update.png)

## Design Files

The HTML wireframes are in the `wireframes/` folder:

- `wireframes/index.html`
- `wireframes/01-login.html`
- `wireframes/02-register.html`
- `wireframes/03-customer-dashboard.html`
- `wireframes/04-manager-dashboard.html`

There is also a short flow document here:

- [End-to-End Flows](docs/end-to-end-flows.md)

## Setup

Create a `.env` file from the example file and set the values:

```bash
cp .env.example .env
```

The local values used for development are:

```bash
MONGO_URI=mongodb://127.0.0.1:27017/quickbites
AUTH_SECRET=<auth-secret>
```

Install the dependencies:

```bash
npm install
```

Start MongoDB. The easiest way is with Docker:

```bash
docker compose up -d mongo
```

Seed the database:

```bash
npm run seed
```

Start the app:

```bash
npm run dev
```

The app runs at:

```text
http://localhost:3000
```

## Seed Data

The seed script creates the demo users, demo orders, and **5 products** required for the customer product list.

Products created by `npm run seed`:

- Club Sandwich
- Cheese Sandwich
- Tuna Sandwich
- Chicken Caesar Wrap
- QuickBites Signature Sandwich

Demo logins:

- Manager: `manager@quickbites.com` / `manager123`
- Customer: `customer@quickbites.com` / `customer123`
- Customer: `nara@quickbites.com` / `customer123`
- Customer: `mike@quickbites.com` / `customer123`

To fully clear and recreate the demo database:

```bash
npm run seed -- --reset
```

## Docker

To run the production-style app and MongoDB together:

```bash
docker compose up --build
```

Services:

- Next.js app: `http://localhost:3000`
- MongoDB: `mongodb://localhost:27017/quickbites`

To run the development server inside Docker:

```bash
docker compose --profile dev up --build app-dev mongo
```

The Docker development app runs at:

```text
http://localhost:3001
```

## Testing

The CA brief asks for code-level tests that can run in the browser as a Node package. I used Playwright for this and placed the tests inside the `test/` folder.

Playwright opens the app in a real browser and checks the main user journeys. Before the tests run, the setup script resets the MongoDB demo data so each test starts with the same users, products, and orders.

Test files:

- `test/auth.spec.js`
- `test/customer.spec.js`
- `test/manager.spec.js`

What the tests check:

- `auth.spec.js` checks that a new customer can register and then log in.
- `customer.spec.js` checks menu search, cart quantity changes, checkout, and recent orders.
- `manager.spec.js` checks the manager dashboard totals and order status updates.

Install the Playwright browser once:

```bash
npm run test:e2e:install
```

For local testing, MongoDB is started as a Docker container:

```bash
docker compose up -d mongo
```

Then run the Playwright tests:

```bash
npm run test:e2e
```

The Playwright config starts the Next.js app automatically if it is not already running on `http://127.0.0.1:3000`.

Useful testing commands:

```bash
npm run test:e2e:prepare
npm run test:e2e:headed
```

## Main Routes

Pages:

- `/login`
- `/register`
- `/dashboard`
- `/manager`

API routes:

- `POST /api/auth/register`
- `GET /api/products`
- `GET /api/orders`
- `POST /api/orders`
- `GET /api/manager/orders`
- `PATCH /api/manager/orders/:orderId`

Authentication is handled with NextAuth credentials login. Route protection is handled in `middleware.js`, so customers and managers are sent to the correct dashboard after login.
