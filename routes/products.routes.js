const express = require('express');
const router = express.Router();
const { readDB, writeDB, generateId } = require('../utils/db');

router.post('/', (req, res) => {
  try {
    const { name, price, stock } = req.body;

    if (!name || price === undefined || stock === undefined) {
      return res.status(400).json({ error: 'Missing required fields: name, price, stock' });
    }

    const db = readDB();
    const newProduct = {
      id: generateId(db.products),
      name,
      price,
      stock
    };

    db.products.push(newProduct);
    writeDB(db);

    res.status(201).json({ message: 'Product created', product: newProduct });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/', (req, res) => {
  try {
    const db = readDB();
    res.status(200).json({ products: db.products });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:productId', (req, res) => {
  try {
    const { productId } = req.params;
    const db = readDB();
    const product = db.products.find(p => p.id === parseInt(productId));

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.status(200).json({ product });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/:productId/stock', (req, res) => {
  try {
    const { productId } = req.params;
    const { stock } = req.body;

    if (stock === undefined) {
      return res.status(400).json({ error: 'Stock value is required' });
    }

    const db = readDB();
    const product = db.products.find(p => p.id === parseInt(productId));

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    product.stock = stock;
    writeDB(db);

    res.status(200).json({ message: 'Stock updated', product });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;