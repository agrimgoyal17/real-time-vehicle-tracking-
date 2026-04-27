const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const { protect, adminOnly } = require('../middleware/auth');

// POST /api/bookings/create
router.post('/create', protect, async (req, res) => {
  try {
    const { vehicleId, seatNumbers, amount } = req.body;

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    if (vehicle.availableSeats < seatNumbers.length)
      return res.status(400).json({ message: 'Not enough seats available' });

    const booking = await Booking.create({
      userId: req.user._id,
      vehicleId,
      seatNumbers,
      amount,
      status: 'confirmed',
      refundStatus: 'none',
    });

    vehicle.availableSeats -= seatNumbers.length;
    await vehicle.save();

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/bookings/user/me  (current logged-in user)
router.get('/user/me', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('vehicleId', 'vehicleNumber type driverName driverPhone route fare')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/bookings/user/all (admin - all bookings)
router.get('/user/all', protect, adminOnly, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('userId', 'name email phone')
      .populate('vehicleId', 'vehicleNumber type driverName route')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/bookings/user/:id  (by userId param)
router.get('/user/:id', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.params.id })
      .populate('vehicleId', 'vehicleNumber type driverName driverPhone route fare')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/bookings/cancel/:id
router.put('/cancel/:id', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });
    if (booking.status === 'cancelled')
      return res.status(400).json({ message: 'Booking already cancelled' });

    booking.status = 'cancelled';
    booking.refundStatus = 'pending';
    await booking.save();

    await Vehicle.findByIdAndUpdate(booking.vehicleId, {
      $inc: { availableSeats: booking.seatNumbers.length },
    });

    res.json({ message: 'Booking cancelled. Refund initiated.', booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
