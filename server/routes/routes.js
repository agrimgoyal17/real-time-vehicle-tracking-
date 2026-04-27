const express = require('express');
const router = express.Router();
const Route = require('../models/Route');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/routes
router.get('/', async (req, res) => {
  try {
    const routes = await Route.find({ active: true });
    res.json(routes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/routes/:id
router.get('/:id', async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);
    if (!route) return res.status(404).json({ message: 'Route not found' });
    res.json(route);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/routes
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const route = await Route.create(req.body);
    res.status(201).json(route);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/routes/:id
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const route = await Route.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(route);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/routes/:id
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Route.findByIdAndDelete(req.params.id);
    res.json({ message: 'Route deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
