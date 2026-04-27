const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    source: { type: String, required: true },
    destination: { type: String, required: true },
    stops: [{ type: String }],
    distance: { type: Number },
    estimatedTime: { type: String },
    sourceCoords: {
      lat: { type: Number },
      lng: { type: Number },
    },
    destCoords: {
      lat: { type: Number },
      lng: { type: Number },
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Route', routeSchema);
