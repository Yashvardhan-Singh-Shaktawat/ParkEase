import mongoose from 'mongoose';

const searchLogSchema = new mongoose.Schema(
  {
    clientId: { type: String, index: true },
    city: { type: String, default: 'Jaipur' },
    zone: { type: String, default: 'All' },
    vehicleType: { type: String, default: 'car' },
    filters: { type: mongoose.Schema.Types.Mixed, default: {} },
    resultCount: { type: Number, default: 0 },
    eventType: { type: String, enum: ['search', 'slot_view'], default: 'search' },
    facilitySlug: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('SearchLog', searchLogSchema);

