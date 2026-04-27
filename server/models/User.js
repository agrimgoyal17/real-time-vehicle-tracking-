const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'driver', 'admin'], default: 'user' },
    wallet: { type: Number, default: 0 },
    avatar: { type: String, default: '' },
    
    // Driver specific fields
    aadhaar: { type: String, default: '' },
    licenseNumber: { type: String, default: '' },
    licensePhoto: { type: String, default: '' },
    driverPhoto: { type: String, default: '' },
    address: { type: String, default: '' },
    experience: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },
    verificationStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
    rating: { type: Number, default: 0 },
    totalRatings: { type: Number, default: 0 },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
