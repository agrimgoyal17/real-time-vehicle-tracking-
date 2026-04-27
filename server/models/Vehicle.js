const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    vehicleName: { type: String, required: true },
    vehicleNumber: { type: String, required: true, unique: true, uppercase: true },
    type: { type: String, enum: ['Bus', 'Mini Bus', 'Van', 'Tempo', 'Auto'], required: true },
    driverName: { type: String, required: true },
    driverPhone: { type: String, required: true },
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    driverRating: { type: Number, default: 0 },
    driverVerified: { type: Boolean, default: false },
    
    routeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Route' },
    source: { type: String, default: '' },
    destination: { type: String, default: '' },
    pickupPoint: { type: String, default: '' },
    dropPoint: { type: String, default: '' },
    
    totalSeats: { type: Number, required: true },
    availableSeats: { type: Number, required: true },
    fare: { type: Number, required: true },
    
    rcNumber: { type: String, default: '' },
    insuranceNumber: { type: String, default: '' },
    pollutionCertificate: { type: String, default: '' },
    
    images: [{ type: String }],
    amenities: [{ type: String }],
    
    status: { type: String, enum: ['active', 'inactive', 'on-trip'], default: 'active' },
    rating: { type: Number, default: 0 },
    totalRatings: { type: Number, default: 0 },
    estimatedTime: { type: String, default: '0h 0m' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
