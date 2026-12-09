import mongoose from 'mongoose';

const levelSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, required: true },
    rows: { type: Number, required: true, min: 1 },
    cols: { type: Number, required: true, min: 1 },
    accessibleSlots: [String],
    evSlots: [String],
  },
  { _id: false }
);

const facilitySchema = new mongoose.Schema(
  {
    slug: { type: String, unique: true, index: true },
    name: { type: String, required: true },
    city: { type: String, required: true, index: true },
    zone: { type: String, required: true, index: true },
    address: { type: String, default: '' },
    profile: { type: String, enum: ['office', 'mall', 'market'], default: 'market' },
    seed: { type: Number, default: 101 },
    ratePerHour: { type: Number, required: true, min: 10 },
    dailyCap: { type: Number, required: true, min: 50 },
    openHours: {
      open: { type: String, default: '06:00' },
      close: { type: String, default: '23:00' },
      is24x7: { type: Boolean, default: false },
    },
    vehicleTypes: [{ type: String, enum: ['bike', 'car', 'suv', 'ev'] }],
    facilities: [String],
    levels: [levelSchema],
    totalSlots: { type: Number, required: true },
    distanceKm: { type: Number, default: 1.5 },
    location: {
      lat: Number,
      lng: Number,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Facility', facilitySchema);

