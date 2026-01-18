const express = require('express');
const router = express.Router();
const { readDB, writeDB, getCurrentDate, generateId } = require('../utils/db');

router.post('/', (req, res) => {
  try {
    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({ error: 'Missing required fields: productId, quantity' });
    }

    const db = readDB();
    const product = db.products.find(p => p.id === parseInt(productId));

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (product.stock === 0) {
      return res.status(400).json({ error: 'Product out of stock' });
    }

    if (quantity > product.stock) {
      return res.status(400).json({ error: `Insufficient stock. Available: ${product.stock}` });
    }

    const totalAmount = product.price * quantity;

    const newOrder = {
      id: generateId(db.orders),
      productId: parseInt(productId),
      quantity: parseInt(quantity),
      totalAmount,
      status: 'placed',
      createdAt: getCurrentDate()
    };

    product.stock -= quantity;

    db.orders.push(newOrder);
    writeDB(db);

    res.status(201).json({ message: 'Order created successfully', order: newOrder });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/', (req, res) => {
  try {
    const db = readDB();
    res.status(200).json({ 
      totalOrders: db.orders.length,
      orders: db.orders 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:orderId', (req, res) => {
  try {
    const { orderId } = req.params;
    const db = readDB();
    const order = db.orders.find(o => o.id === parseInt(orderId));

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.status(200).json({ order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:orderId', (req, res) => {
  try {
    const { orderId } = req.params;
    const db = readDB();
    const order = db.orders.find(o => o.id === parseInt(orderId));

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.status === 'cancelled') {
      return res.status(400).json({ error: 'Order is already cancelled' });
    }

    const currentDate = getCurrentDate();
    if (order.createdAt !== currentDate) {
      return res.status(400).json({ error: 'Order can only be cancelled on the same day it was placed' });
    }

    const product = db.products.find(p => p.id === order.productId);
    if (product) {
      product.stock += order.quantity;
    }

    order.status = 'cancelled';
    writeDB(db);

    res.status(200).json({ message: 'Order cancelled successfully', order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/change-status/:orderId', (req, res) => {
  try {
    const { orderId } = req.params;
    const { newStatus } = req.body;

    if (!newStatus) {
      return res.status(400).json({ error: 'newStatus is required' });
    }

    const validStatuses = ['placed', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(newStatus)) {
      return res.status(400).json({ error: 'Invalid status. Valid statuses: placed, shipped, delivered, cancelled' });
    }

    const db = readDB();
    const order = db.orders.find(o => o.id === parseInt(orderId));

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.status === 'cancelled' || order.status === 'delivered') {
      return res.status(400).json({ error: `Cannot change status of ${order.status} orders` });
    }

    const statusFlow = { 'placed': 1, 'shipped': 2, 'delivered': 3 };
    const currentStatusLevel = statusFlow[order.status];
    const newStatusLevel = statusFlow[newStatus];

    if (newStatusLevel <= currentStatusLevel) {
      return res.status(400).json({ error: 'Cannot skip or go back in status flow. Valid flow: placed → shipped → delivered' });
    }

    order.status = newStatus;
    writeDB(db);

    res.status(200).json({ message: `Order status changed to ${newStatus}`, order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
