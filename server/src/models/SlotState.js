import mongoose from 'mongoose';

const slotStateSchema = new mongoose.Schema(
  {
    facility: { type: mongoose.Schema.Types.ObjectId, ref: 'Facility', required: true },
    facilitySlug: { type: String, index: true },
    level: { type: String, required: true },
    slotId: { type: String, required: true },
    state: { type: String, enum: ['maintenance', 'blocked'], required: true },
    reason: { type: String, default: '' },
  },
  { timestamps: true }
);

slotStateSchema.index({ facility: 1, level: 1, slotId: 1 }, { unique: true });

export default mongoose.model('SlotState', slotStateSchema);

