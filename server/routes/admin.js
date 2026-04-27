const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Route = require('../models/Route');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/admin/stats - Dashboard stats
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const [totalUsers, totalVehicles, totalBookings, payments] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Vehicle.countDocuments(),
      Booking.countDocuments(),
      Payment.find({ paymentStatus: 'success' }),
    ]);

    const revenue = payments.reduce((sum, p) => sum + p.amount, 0);

    res.json({
      totalUsers,
      totalVehicles,
      totalBookings,
      revenue,
      totalDrivers: await User.countDocuments({ role: 'driver' }),
      totalRoutes: await Route.countDocuments(),
      activeVehicles: await Vehicle.countDocuments({ status: 'on-trip' }),
      pendingDrivers: await User.countDocuments({ role: 'driver', verificationStatus: 'pending' }),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/users - All users
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/admin/users/:id - Delete user
router.delete('/users/:id', protect, adminOnly, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/drivers - All drivers with verification status
router.get('/drivers', protect, adminOnly, async (req, res) => {
  try {
    const drivers = await User.find({ role: 'driver' })
      .select('-password')
      .sort({ createdAt: -1 });
    res.json(drivers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/drivers/pending - Pending driver verification
router.get('/drivers/pending', protect, adminOnly, async (req, res) => {
  try {
    const drivers = await User.find({ role: 'driver', verificationStatus: 'pending' })
      .select('-password')
      .sort({ createdAt: -1 });
    res.json(drivers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/admin/drivers/:id/verify - Verify driver
router.put('/drivers/:id/verify', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body; // 'verified' or 'rejected'

    if (!['verified', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid verification status' });
    }

    const driver = await User.findByIdAndUpdate(
      req.params.id,
      { 
        verificationStatus: status,
        isVerified: status === 'verified' ? true : false
      },
      { new: true }
    ).select('-password');

    res.json({
      message: `Driver ${status} successfully`,
      driver
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/admin/drivers/:id - Delete driver
router.delete('/drivers/:id', protect, adminOnly, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await Vehicle.deleteMany({ driverId: req.params.id });
    res.json({ message: 'Driver and associated vehicles deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/bookings - All bookings
router.get('/bookings', protect, adminOnly, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('userId', 'name email phone')
      .populate('vehicleId', 'vehicleNumber type driverName')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/vehicles - All vehicles
router.get('/vehicles', protect, adminOnly, async (req, res) => {
  try {
    const vehicles = await Vehicle.find()
      .populate('driverId', 'name email phone')
      .sort({ createdAt: -1 });
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/admin/vehicles/:id/approve - Approve/verify vehicle
router.put('/vehicles/:id/approve', protect, adminOnly, async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      { status: 'active' },
      { new: true }
    );
    res.json({ message: 'Vehicle approved', vehicle });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/routes - All routes
router.get('/routes', protect, adminOnly, async (req, res) => {
  try {
    const routes = await Route.find().sort({ createdAt: -1 });
    res.json(routes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/admin/routes - Create route
router.post('/routes', protect, adminOnly, async (req, res) => {
  try {
    const route = await Route.create(req.body);
    res.status(201).json(route);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
