# Sokofy API Documentation

Base URL: `http://localhost:5000/api`

All protected routes require: `Authorization: Bearer <token>`

---

## Auth

### POST /auth/register
```json
{ "name": "John", "email": "john@email.com", "password": "pass123", "role": "seller", "storeName": "My Store", "phone": "0712345678" }
```
Returns: `{ success, token, user }`

### POST /auth/login
```json
{ "email": "john@email.com", "password": "pass123" }
```
Returns: `{ success, token, user }`

### GET /auth/me
Protected. Returns current user.

### PUT /auth/profile
Protected. Update name, phone, storeName, bio.

---

## Products

### GET /api/products
Query params: `search`, `category`, `page`, `limit`

### GET /api/products/:id
`:id` can be MongoDB ID or slug.

### POST /api/products
Protected (seller). Multipart form:
- `file` (required) — digital product file
- `cover` (optional) — cover image
- `title`, `description`, `price`, `category`

### PUT /api/products/:id
Protected (seller, owner only).

### DELETE /api/products/:id
Protected (seller, owner only). Soft delete.

### GET /api/products/seller/mine
Protected (seller). Returns own products.

---

## Payment

### POST /api/payment/mpesa
Protected.
```json
{ "productId": "<id>", "phone": "0712345678" }
```
Returns: `{ success, downloadToken }` in sandbox.

### POST /api/payment/airtel
Protected.
```json
{ "productId": "<id>", "phone": "0752345678" }
```

### POST /api/payment/mpesa/callback
Webhook called by Safaricom (no auth).

### GET /api/payment/verify/:orderId
Protected. Check payment status for an order.

---

## Orders

### GET /api/orders
Protected. Returns buyer's paid orders.

### GET /api/orders/seller/sales
Protected (seller). Returns seller's sales.

### GET /api/orders/download/:token
Public (token = auth). Downloads the product file.
Token is valid for 7 days, max 3 downloads.

---

## Dashboard

### GET /api/user/dashboard
Protected. Returns role-based dashboard data.

Seller response:
```json
{
  "role": "seller",
  "stats": { "totalProducts", "totalSales", "totalEarnings", "monthlyRevenue" },
  "products": [...],
  "recentSales": [...]
}
```

Buyer response:
```json
{
  "role": "buyer",
  "stats": { "totalPurchases", "totalSpent" },
  "purchases": [...]
}
```
