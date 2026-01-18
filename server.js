const express = require('express');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const productsRouter = require('./routes/products.routes');
const ordersRouter = require('./routes/orders.routes');
const analyticsRouter = require('./routes/analytics.routes');

app.use('/products', productsRouter);
app.use('/orders', ordersRouter);
app.use('/analytics', analyticsRouter);

app.get('/', (req, res) => {
  res.json({ 
    message: 'E-commerce Orders & Analytics API',
    version: '1.0.0',
    endpoints: {
      products: '/products',
      orders: '/orders',
      analytics: '/analytics'
    }
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Analytics API: http://localhost:${PORT}/analytics`);
  console.log(`🛍️  Orders API: http://localhost:${PORT}/orders`);
  console.log(`📦 Products API: http://localhost:${PORT}/products`);
});