# End-to-End Flows

This document summarizes the complete customer and manager journeys in the QuickBites application.

## Customer Flow

```mermaid
flowchart TD
  A[Open App] --> B{Authenticated?}
  B -- No --> C[Login Page]
  C --> D[Sign In with NextAuth Credentials]
  D --> E{Valid Customer Account?}
  E -- No --> C
  E -- Yes --> F[Customer Dashboard]
  B -- Yes, customer --> F
  F --> G[Fetch Products]
  G --> H[Browse Menu]
  H --> I[Search / Filter Products]
  H --> J[Adjust Quantities]
  J --> K[Cart Updates]
  K --> L[Checkout]
  L --> M[POST Order]
  M --> N[Order Saved]
  N --> O[Recent Orders Refresh]
  O --> P[Logout]
```

### Customer Steps

1. The user opens the app.
2. If not authenticated, they are sent to `/login`.
3. The customer signs in with the NextAuth credentials flow.
4. On success, they are redirected to `/dashboard`.
5. The dashboard loads available products from the products API.
6. The customer can search/filter menu items by name or description.
7. The customer adjusts quantities and builds a cart.
8. On checkout, the app posts the order to the orders API.
9. The order is saved in MongoDB with embedded line items.
10. The customer sees success feedback and the recent orders list updates.
11. The customer can log out at any time.

## Manager Flow

```mermaid
flowchart TD
  A[Open App] --> B{Authenticated?}
  B -- No --> C[Login Page]
  C --> D[Sign In with NextAuth Credentials]
  D --> E{Valid Manager Account?}
  E -- No --> C
  E -- Yes --> F[Manager Dashboard]
  B -- Yes, manager --> F
  F --> G[Fetch All Orders]
  G --> H[Show Stats Cards]
  G --> I[Show Orders Table]
  I --> J[Change Order Status]
  J --> K[PATCH Manager Order Status]
  K --> L[Order Row Updates]
  L --> M[Logout]
```

### Manager Steps

1. The manager opens the app.
2. If not authenticated, they are sent to `/login`.
3. The manager signs in with the NextAuth credentials flow.
4. On success, they are redirected to `/manager`.
5. The manager dashboard loads all orders.
6. The page calculates total orders, total revenue, and average order value.
7. The manager reviews the orders table.
8. The manager can update an order status to `placed`, `preparing`, `delivered`, or `cancelled`.
9. The app sends the change to the manager order status API.
10. The table updates and feedback is shown.
11. The manager can log out at any time.

## Route Summary

### Customer

- `/login`
- `/register`
- `/dashboard`
- `GET /api/products`
- `GET /api/orders`
- `POST /api/orders`

### Manager

- `/login`
- `/manager`
- `GET /api/manager/orders`
- `PATCH /api/manager/orders/:orderId`
