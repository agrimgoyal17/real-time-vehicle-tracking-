const mongoose = require('mongoose');

const liveLocationSchema = new mongoose.Schema(
  {
    vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true, unique: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    speed: { type: Number, default: 0 },
    heading: { type: Number, default: 0 },
    updatedAt: { type: Date, default: Date.now },
  }
);

module.exports = mongoose.model('LiveLocation', liveLocationSchema);
