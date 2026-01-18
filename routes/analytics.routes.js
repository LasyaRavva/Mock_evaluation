const express = require('express');
const router = express.Router();
const { readDB } = require("../utils/db");

router.get('/', (req, res) => {
  res.status(200).json({
    message: 'Analytics endpoints',
    endpoints: {
      allOrders: '/analytics/allorders',
      cancelled: '/analytics/cancelled-orders',
      shipped: '/analytics/shipped',
      totalRevenueByProduct: '/analytics/total-revenue/:productId',
      overallRevenue: '/analytics/alltotalrevenue'
    }
  });
});

router.get('/allorders', (req, res) => {
    try {
        const db = readDB();
        let orderList = [];
        let count = 0;

        db.orders.forEach(order => {
            orderList.push(order);
            count++;
        });

        res.status(200).json({
            totalOrders: count,
            orders: orderList
        });

    } catch (error) {
        res.status(500).json({error: error.message});
    }
});

router.get('/cancelled-orders', (req, res) => {
  try {
    const db = readDB();

    const cancelledOrders = db.orders.filter(order => order.status === 'cancelled');
    const count = cancelledOrders.length;

    res.status(200).json ({
      totalCancelledOrders: count,
      orders: cancelledOrders
    });
  } catch (error) {
    res.status(500).json({error: error.message});
  }
});

router.get('/shipped', (req, res) => {
    try {
        const db = readDB();

        const shippedOrders = db.orders.filter(order => order.status === 'shipped');

        const count = shippedOrders.length;

        res.status(200).json ({
            totalShippedOrders: count,
            orders: shippedOrders
        })
    } catch (error) {
        res.status(500).json({error: error.message});
    }
})

router.get('/total-revenue/:productId', (req, res) => {
  try {
    const { productId } = req.params;
    const db = readDB();

    const product = db.products.find(p => p.id === parseInt(productId));
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const productOrders = db.orders
      .filter(order => order.productId === parseInt(productId) && order.status !== 'cancelled');

    const totalRevenue = productOrders.reduce((sum, order) => {
      return sum + (order.quantity * product.price);
    }, 0);

    res.status(200).json({
      productId: parseInt(productId),
      productName: product.name,
      productPrice: product.price,
      orderCount: productOrders.length,
      totalRevenue: totalRevenue
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/alltotalrevenue', (req, res) => {
  try {
    const db = readDB();
    const validOrders = db.orders.filter(order => order.status !== 'cancelled');

    const totalRevenue = validOrders.reduce((sum, order) => {
      const product = db.products.find(p => p.id === order.productId);
      return sum + (order.quantity * (product ? product.price : 0));
    }, 0);

    res.status(200).json({
      totalOrders: validOrders.length,
      totalRevenue: totalRevenue
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;


