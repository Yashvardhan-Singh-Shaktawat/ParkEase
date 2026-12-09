import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, unique: true, required: true, index: true },
    facility: { type: mongoose.Schema.Types.ObjectId, ref: 'Facility', required: false },
    facilitySlug: { type: String, index: true },
    facilityName: { type: String, required: true },
    city: { type: String, default: 'Jaipur' },
    zone: { type: String, default: '' },
    level: { type: String, required: true },
    slotId: { type: String, required: true },
    owner: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
    },
    vehicle: {
      number: { type: String, required: true },
      type: { type: String, enum: ['bike', 'car', 'suv', 'ev'], required: true },
    },
    start: { type: Date, required: true },
    end: { type: Date, required: true },
    graceMinutes: { type: Number, default: 15 },
    hours: { type: Number, required: true, min: 1, max: 24 },
    charge: {
      base: { type: Number, required: true },
      peakSurcharge: { type: Number, default: 0 },
      serviceFee: { type: Number, default: 10 },
      total: { type: Number, required: true },
    },
    status: {
      type: String,
      enum: ['upcoming', 'active', 'completed', 'cancelled'],
      default: 'upcoming',
      index: true,
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    clientId: { type: String, index: true },
  },
  { timestamps: true }
);

export default mongoose.model('Booking', bookingSchema);

