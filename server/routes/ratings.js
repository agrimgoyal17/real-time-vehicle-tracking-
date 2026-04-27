const express = require('express');
const router = express.Router();
const Rating = require('../models/Rating');
const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// POST /api/ratings/create - Rate a vehicle/driver
router.post('/create', protect, async (req, res) => {
  try {
    const { bookingId, vehicleId, driverId, rating, comment } = req.body;

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // Check if user already rated this booking
    const existingRating = await Rating.findOne({ bookingId });
    if (existingRating) {
      return res.status(400).json({ message: 'You have already rated this trip' });
    }

    const newRating = await Rating.create({
      bookingId,
      userId: req.user._id,
      vehicleId,
      driverId,
      rating,
      comment,
    });

    // Update vehicle rating
    const allVehicleRatings = await Rating.find({ vehicleId });
    const avgVehicleRating = allVehicleRatings.reduce((sum, r) => sum + r.rating, 0) / allVehicleRatings.length;
    await Vehicle.findByIdAndUpdate(vehicleId, { 
      rating: avgVehicleRating,
      totalRatings: allVehicleRatings.length
    });

    // Update driver rating
    const allDriverRatings = await Rating.find({ driverId });
    const avgDriverRating = allDriverRatings.reduce((sum, r) => sum + r.rating, 0) / allDriverRatings.length;
    await User.findByIdAndUpdate(driverId, { 
      rating: avgDriverRating,
      totalRatings: allDriverRatings.length
    });

    res.status(201).json({
      message: 'Rating submitted successfully',
      rating: newRating
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/ratings/vehicle/:vehicleId - Get vehicle ratings
router.get('/vehicle/:vehicleId', async (req, res) => {
  try {
    const ratings = await Rating.find({ vehicleId: req.params.vehicleId })
      .populate('userId', 'name avatar')
      .sort({ createdAt: -1 });
    res.json(ratings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/ratings/driver/:driverId - Get driver ratings
router.get('/driver/:driverId', async (req, res) => {
  try {
    const ratings = await Rating.find({ driverId: req.params.driverId })
      .populate('userId', 'name avatar')
      .sort({ createdAt: -1 });
    res.json(ratings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
