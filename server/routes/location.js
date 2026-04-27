const express = require('express');
const router = express.Router();
const LiveLocation = require('../models/LiveLocation');
const { protect, driverOnly } = require('../middleware/auth');

// POST /api/location/update
router.post('/update', protect, driverOnly, async (req, res) => {
  try {
    const { vehicleId, latitude, longitude, speed, heading } = req.body;

    const location = await LiveLocation.findOneAndUpdate(
      { vehicleId },
      { vehicleId, latitude, longitude, speed: speed || 0, heading: heading || 0, updatedAt: new Date() },
      { upsert: true, new: true }
    );

    // Emit via socket.io
    const io = req.app.get('io');
    io.to(`vehicle-${vehicleId}`).emit('vehicle-location', {
      vehicleId,
      latitude,
      longitude,
      speed,
      timestamp: new Date(),
    });

    res.json({ success: true, location });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/location/live
router.get('/live', async (req, res) => {
  try {
    const locations = await LiveLocation.find().populate('vehicleId', 'vehicleNumber type driverName');
    res.json(locations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/location/live/:vehicleId
router.get('/live/:vehicleId', async (req, res) => {
  try {
    const location = await LiveLocation.findOne({ vehicleId: req.params.vehicleId });
    if (!location) return res.status(404).json({ message: 'No live location found' });
    res.json(location);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
