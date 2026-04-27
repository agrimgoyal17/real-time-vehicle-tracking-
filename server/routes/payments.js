const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const { protect } = require('../middleware/auth');

// POST /api/payments/create
router.post('/create', protect, async (req, res) => {
  try {
    const { bookingId, amount, method } = req.body;

    // Simulate payment gateway processing
    const transactionRef = 'TXN' + Date.now() + Math.floor(Math.random() * 9999);

    const payment = await Payment.create({
      bookingId,
      userId: req.user._id,
      amount,
      method: method || 'card',
      paymentStatus: 'success',
      transactionRef,
    });

    // Update booking status
    await Booking.findByIdAndUpdate(bookingId, { status: 'confirmed' });

    res.status(201).json({
      success: true,
      payment,
      message: 'Payment successful!',
      receipt: {
        transactionRef,
        amount,
        method,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/payments/history
router.get('/history', protect, async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .populate('bookingId')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
