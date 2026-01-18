# E-commerce Orders & Analytics API

A RESTful API built with Node.js and Express.js for managing e-commerce orders, products, and analytics with local JSON database persistence.

## 🚀 Quick Start

### Installation
```bash
cd ecommerce-api
npm install
```

### Run Server
```bash
npm start
# or for development with auto-reload
npm run dev
```

Server will run on `http://localhost:3000`

---

## 📚 API Endpoints

### Products API (`/products`)

#### 1. Create Product
```
POST /products
Body: { "name": "Mobile", "price": 20000, "stock": 15 }
Response: 201 Created
```

#### 2. Get All Products
```
GET /products
Response: 200 OK
```

#### 3. Get Product by ID
```
GET /products/:productId
Response: 200 OK
```

#### 4. Update Product Stock
```
PATCH /products/:productId/stock
Body: { "stock": 10 }
Response: 200 OK
```

---

### Orders API (`/orders`)

#### 1. Create Order
```
POST /orders
Body: { "productId": 1, "quantity": 3 }
Response: 201 Created
Status Codes: 201 | 400 (Insufficient Stock) | 404 (Product Not Found)
```

**Rules:**
- Calculates totalAmount = product.price × quantity
- Reduces product stock automatically
- Rejects if stock is 0 or quantity > available stock

#### 2. Get All Orders
```
GET /orders
Response: 200 OK - Returns all orders (placed/shipped/delivered/cancelled)
```

#### 3. Get Order by ID
```
GET /orders/:orderId
Response: 200 OK
```

#### 4. Cancel Order (Soft Delete)
```
DELETE /orders/:orderId
Response: 200 OK
Status Codes: 200 | 400 (Bad Request) | 404 (Not Found)
```

**Rules:**
- Soft delete only (status changed to 'cancelled')
- Can only cancel orders placed on the same day
- Reverts product stock upon cancellation
- Cannot cancel already cancelled orders

#### 5. Change Order Status
```
PATCH /orders/change-status/:orderId
Body: { "newStatus": "shipped" }
Response: 200 OK
Status Codes: 200 | 400 (Bad Request) | 404 (Not Found)
```

**Valid Status Flow:** placed → shipped → delivered
- Cannot skip status levels
- Cannot change status of cancelled or delivered orders

---

### Analytics API (`/analytics`)

#### 1. All Orders with Count
```
GET /analytics/allorders
Response: { totalOrders: number, orders: [] }
Uses: forEach
```

#### 2. Cancelled Orders with Count
```
GET /analytics/cancelled-orders
Response: { totalCancelledOrders: number, orders: [] }
Uses: filter
```

#### 3. Shipped Orders with Count
```
GET /analytics/shipped
Response: { totalShippedOrders: number, orders: [] }
Uses: filter
```

#### 4. Total Revenue by Product
```
GET /analytics/total-revenue/:productId
Response: { productId, productName, productPrice, orderCount, totalRevenue }
Uses: filter, reduce
```

**Logic:**
- Filters orders by productId
- Excludes cancelled orders
- Formula: totalRevenue = Σ (order.quantity × product.price)

#### 5. Overall Total Revenue
```
GET /analytics/alltotalrevenue
Response: { totalOrders, totalRevenue }
Uses: filter, reduce
```

**Logic:**
- Filters out cancelled orders
- Sums all revenues across all products

---

## 🏗️ Project Structure

```
ecommerce-api/
├── server.js                 # Main Express server
├── package.json              # Dependencies
├── db.json                   # Local JSON database
├── utils/
│   └── db.js                # Database utilities
└── routes/
    ├── products.routes.js   # Products endpoints
    ├── orders.routes.js     # Orders endpoints
    └── analytics.routes.js  # Analytics endpoints
```

---

## 📊 Database Schema

### db.json
```json
{
  "products": [
    { "id": 1, "name": "Mobile", "price": 20000, "stock": 15 },
    { "id": 2, "name": "Laptop", "price": 50000, "stock": 8 },
    { "id": 3, "name": "Tablet", "price": 15000, "stock": 12 }
  ],
  "orders": [
    {
      "id": 1,
      "productId": 1,
      "quantity": 3,
      "totalAmount": 60000,
      "status": "placed",
      "createdAt": "2026-01-18"
    }
  ]
}
```

---

## 🎯 Key Features

✅ **Higher-Order Functions**: All analytics use map, filter, reduce, forEach
✅ **Local Persistence**: Uses db.json for data storage
✅ **Proper Status Codes**: 201, 200, 400, 404, 500
✅ **Stock Management**: Automatic stock reduction and reversion
✅ **Order Lifecycle**: placed → shipped → delivered
✅ **Soft Deletes**: Orders marked as cancelled, not deleted
✅ **Revenue Calculation**: Accurate formula implementation
✅ **Edge Cases**: All edge cases handled

---

## 📝 Testing Examples

### Create a Product
```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Mouse","price":500,"stock":50}'
```

### Create an Order
```bash
curl -X POST http://localhost:3000/orders \
  -H "Content-Type: application/json" \
  -d '{"productId":1,"quantity":2}'
```

### Get Total Revenue for Product 1
```bash
curl http://localhost:3000/analytics/total-revenue/1
```

### Get Overall Revenue
```bash
curl http://localhost:3000/analytics/alltotalrevenue
```

---

## ⚙️ Technologies Used

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **JSON** - Data storage

---

## 📋 Commit Schedule

- **Commit 1**: Package.json setup
- **Commit 2**: Database initialization
- **Commit 3**: Database utilities
- **Commit 4**: Products routes
- **Commit 5**: Orders routes (CRUD + Cancel + Status)
- **Commit 6**: Analytics routes (5 endpoints with HOF)
- **Commit 7**: Server setup & complete

Make commits every 20 minutes as suggested above.

---

## 🔒 Important Rules

❌ **No External Database** - All data in db.json
❌ **No Loops in Analytics** - Use map, filter, reduce, forEach only
❌ **No Hard Deletes** - Orders use soft delete (status change)
✅ **Revenue Formula** - price × quantity
✅ **Status Flow** - placed → shipped → delivered (no skipping)
✅ **Cancellation Rules** - Only same day, reverts stock

---

## 📞 Support

For issues or questions, check the error responses for status codes and error messages.