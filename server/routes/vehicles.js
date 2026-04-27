const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const { protect, adminOnly, driverOnly } = require('../middleware/auth');

// GET /api/vehicles - Get all vehicles with filtering
router.get('/', async (req, res) => {
  try {
    const { type, status, source, destination, sort } = req.query;
    const filter = {};
    
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (source) filter.source = { $regex: source, $options: 'i' };
    if (destination) filter.destination = { $regex: destination, $options: 'i' };
    
    let query = Vehicle.find(filter).populate('driverId', 'name rating driverPhoto');
    
    if (sort === 'cheapest') query = query.sort({ fare: 1 });
    else if (sort === 'fastest') query = query.sort({ estimatedTime: 1 });
    else if (sort === 'rated') query = query.sort({ rating: -1 });
    else query = query.sort({ createdAt: -1 });
    
    const vehicles = await query;
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/vehicles/search - Search vehicles by route
router.post('/search', async (req, res) => {
  try {
    const { source, destination } = req.body;
    if (!source || !destination) {
      return res.status(400).json({ message: 'Source and destination required' });
    }

    const vehicles = await Vehicle.find({
      source: { $regex: source, $options: 'i' },
      destination: { $regex: destination, $options: 'i' },
      status: 'active',
      availableSeats: { $gt: 0 }
    }).populate('driverId', 'name rating driverPhoto driverVerified');

    // Add tags for cheapest, fastest, best rated
    if (vehicles.length > 0) {
      const cheapest = Math.min(...vehicles.map(v => v.fare));
      const fastest = vehicles.reduce((prev, current) => 
        parseInt(prev.estimatedTime) < parseInt(current.estimatedTime) ? prev : current
      );
      const bestRated = Math.max(...vehicles.map(v => v.rating));

      vehicles.forEach(v => {
        v.tags = [];
        if (v.fare === cheapest) v.tags.push('Cheapest');
        if (v.estimatedTime === fastest.estimatedTime) v.tags.push('Fastest');
        if (v.rating === bestRated) v.tags.push('Top Rated');
      });
    }

    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/vehicles/:id - Get single vehicle details
router.get('/:id', async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id)
      .populate('driverId', 'name phone email rating driverPhoto driverVerified');
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    res.json(vehicle);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/vehicles - Create vehicle (Admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const vehicle = await Vehicle.create(req.body);
    res.status(201).json(vehicle);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST /api/vehicles/driver/register - Driver registers vehicle
router.post('/driver/register', protect, driverOnly, async (req, res) => {
  try {
    const { vehicleName, vehicleNumber, type, totalSeats, fare, source, destination, pickupPoint, dropPoint, estimatedTime } = req.body;
    
    const vehicle = await Vehicle.create({
      vehicleName,
      vehicleNumber,
      type,
      totalSeats,
      availableSeats: totalSeats,
      fare,
      driverId: req.user._id,
      driverName: req.user.name,
      driverPhone: req.user.phone,
      driverRating: req.user.rating || 0,
      driverVerified: req.user.isVerified || false,
      source,
      destination,
      pickupPoint,
      dropPoint,
      estimatedTime,
    });

    res.status(201).json({
      success: true,
      message: 'Vehicle registered successfully',
      vehicle
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/vehicles/:id - Update vehicle
router.put('/:id', protect, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    
    // Only driver or admin can update
    if (vehicle.driverId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updated = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/vehicles/:id - Delete vehicle
router.delete('/:id', protect, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
    
    // Only driver or admin can delete
    if (vehicle.driverId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Vehicle.findByIdAndDelete(req.params.id);
    res.json({ message: 'Vehicle deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/vehicles/driver/my-vehicles - Get driver's vehicles
router.get('/driver/my-vehicles', protect, driverOnly, async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ driverId: req.user._id });
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
