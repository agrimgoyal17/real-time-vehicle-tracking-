const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    paymentId: { type: String, unique: true },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    method: { type: String, enum: ['card', 'upi', 'netbanking', 'wallet'], default: 'card' },
    paymentStatus: {
      type: String,
      enum: ['pending', 'success', 'failed', 'refunded'],
      default: 'pending',
    },
    transactionRef: { type: String },
  },
  { timestamps: true }
);

paymentSchema.pre('save', function (next) {
  if (!this.paymentId) {
    this.paymentId = 'PAY' + Date.now() + Math.floor(Math.random() * 9999);
  }
  next();
});

module.exports = mongoose.model('Payment', paymentSchema);
