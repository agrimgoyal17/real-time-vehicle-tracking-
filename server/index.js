const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

// Make io accessible in routes
app.set('io', io);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/vehicles', require('./routes/vehicles'));
app.use('/api/routes', require('./routes/routes'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/location', require('./routes/location'));
app.use('/api/ratings', require('./routes/ratings'));
app.use('/api/admin', require('./routes/admin'));

// Root route
app.get('/', (req, res) => {
  res.json({ message: 'RTVTBS API Running ✅', version: '1.0.0' });
});

// Socket.io
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  socket.on('join-vehicle-room', (vehicleId) => {
    socket.join(`vehicle-${vehicleId}`);
    console.log(`Socket ${socket.id} joined vehicle-${vehicleId}`);
  });

  socket.on('driver-location-update', (data) => {
    const { vehicleId, latitude, longitude, speed, heading } = data;
    // Broadcast to all users tracking this vehicle
    io.to(`vehicle-${vehicleId}`).emit('vehicle-location', { 
      vehicleId, 
      latitude, 
      longitude, 
      speed,
      heading,
      timestamp: new Date() 
    });
  });

  socket.on('disconnect', () => {
    console.log('❌ Client disconnected:', socket.id);
  });
});

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Connected');
    server.listen(process.env.PORT || 5000, () => {
      console.log(`🚀 Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB Connection Error:', err.message);
    process.exit(1);
  });
