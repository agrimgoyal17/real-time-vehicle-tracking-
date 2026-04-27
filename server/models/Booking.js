const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    routeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Route' },
    seatNumbers: [{ type: Number }],
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
    },
    refundStatus: {
      type: String,
      enum: ['none', 'pending', 'requested', 'processed', 'completed'],
      default: 'none',
    },
    refundAmount: { type: Number, default: 0 },
    journeyDate: { type: Date },
  },
  { timestamps: true }
);

bookingSchema.pre('save', function (next) {
  if (!this.bookingId) {
    this.bookingId = 'BK' + Date.now() + Math.floor(Math.random() * 1000);
  }
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);
