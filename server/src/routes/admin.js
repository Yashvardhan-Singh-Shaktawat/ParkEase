import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import Facility from '../models/Facility.js';
import Booking from '../models/Booking.js';
import SearchLog from '../models/SearchLog.js';
import SlotState from '../models/SlotState.js';

const router = Router();
router.use(requireAuth, requireAdmin);

const facilitySchema = z.object({
  slug: z.string().optional(),
  name: z.string().min(2),
  city: z.string().min(2),
  zone: z.string().min(2),
  address: z.string().optional(),
  profile: z.enum(['office', 'mall', 'market']).default('market'),
  seed: z.number().int().optional(),
  ratePerHour: z.number().min(10),
  dailyCap: z.number().min(50),
  openHours: z.object({
    open: z.string(),
    close: z.string(),
    is24x7: z.boolean(),
  }),
  vehicleTypes: z.array(z.enum(['bike', 'car', 'suv', 'ev'])).min(1),
  facilities: z.array(z.string()).default([]),
  levels: z
    .array(
      z.object({
        name: z.string(),
        code: z.string(),
        rows: z.number().int().min(1).max(12),
        cols: z.number().int().min(1).max(16),
        accessibleSlots: z.array(z.string()).default([]),
        evSlots: z.array(z.string()).default([]),
      })
    )
    .min(1),
  totalSlots: z.number().int().min(1),
  distanceKm: z.number().optional(),
});

const slotStateSchema = z.object({
  facilityId: z.string().min(1),
  facilitySlug: z.string().optional(),
  level: z.string().min(1),
  slotId: z.string().min(1),
  state: z.enum(['available', 'maintenance', 'blocked']),
  reason: z.string().optional(),
});

router.get('/overview', async (_req, res, next) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      totalBookings,
      todayBookings,
      activeNow,
      cancellations,
      revenueAgg,
      perDay,
      revenueByLot,
      topZones,
    ] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ createdAt: { $gte: startOfToday } }),
      Booking.countDocuments({ status: 'active' }),
      Booking.countDocuments({ status: 'cancelled' }),
      Booking.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$charge.total' } } },
      ]),
      Booking.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
            revenue: { $sum: '$charge.total' },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 14 },
      ]),
      Booking.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: '$facilityName',
            revenue: { $sum: '$charge.total' },
            bookings: { $sum: 1 },
          },
        },
        { $sort: { revenue: -1 } },
        { $limit: 8 },
      ]),
      SearchLog.aggregate([
        { $match: { zone: { $exists: true, $ne: '', $ne: 'All' } } },
        { $group: { _id: '$zone', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
    ]);

    res.json({
      kpis: {
        totalBookings,
        revenue: revenueAgg[0]?.total || 0,
        todayBookings,
        activeNow,
        cancellations,
      },
      perDay: perDay.map((d) => ({ date: d._id, count: d.count, revenue: d.revenue })),
      revenueByLot: revenueByLot.map((l) => ({
        lot: l._id,
        revenue: l.revenue,
        bookings: l.bookings,
      })),
      topZones: topZones.map((z) => ({ zone: z._id, count: z.count })),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/bookings', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 15));
    const filter = {};

    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }
    if (req.query.q) {
      const rx = new RegExp(req.query.q.trim(), 'i');
      filter.$or = [
        { bookingId: rx },
        { facilityName: rx },
        { 'owner.name': rx },
        { 'vehicle.number': rx },
      ];
    }
    if (req.query.from || req.query.to) {
      filter.createdAt = {};
      if (req.query.from) filter.createdAt.$gte = new Date(req.query.from);
      if (req.query.to) filter.createdAt.$lte = new Date(req.query.to);
    }

    const [items, total] = await Promise.all([
      Booking.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Booking.countDocuments(filter),
    ]);

    res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    next(err);
  }
});

router.patch('/bookings/:id', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['upcoming', 'active', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid booking status' });
    }
    const { id } = req.params;
    const filter = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { bookingId: id };
    const updated = await Booking.findOneAndUpdate(filter, { status }, { new: true });
    if (!updated) return res.status(404).json({ error: 'Booking not found' });
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

router.get('/search-logs', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const filter = {};
    if (req.query.zone && req.query.zone !== 'All') filter.zone = req.query.zone;
    if (req.query.from || req.query.to) {
      filter.createdAt = {};
      if (req.query.from) filter.createdAt.$gte = new Date(req.query.from);
      if (req.query.to) filter.createdAt.$lte = new Date(req.query.to);
    }

    const [items, total] = await Promise.all([
      SearchLog.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      SearchLog.countDocuments(filter),
    ]);

    res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    next(err);
  }
});

router.post('/facilities', validate(facilitySchema), async (req, res, next) => {
  try {
    const data = req.validatedBody;
    const slug =
      data.slug ||
      `${data.city}-${data.name}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    const created = await Facility.create({
      ...data,
      slug,
      seed: data.seed || Math.floor(100 + Math.random() * 899),
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.put('/facilities/:id', validate(facilitySchema), async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id };
    const updated = await Facility.findOneAndUpdate(filter, req.validatedBody, { new: true });
    if (!updated) return res.status(404).json({ error: 'Facility not found' });
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

router.delete('/facilities/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id };
    const deleted = await Facility.findOneAndDelete(filter);
    if (!deleted) return res.status(404).json({ error: 'Facility not found' });
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

router.get('/slot-states', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.facilityId) {
      if (mongoose.Types.ObjectId.isValid(req.query.facilityId)) {
        filter.facility = req.query.facilityId;
      } else {
        filter.facilitySlug = req.query.facilityId;
      }
    }
    if (req.query.level) filter.level = req.query.level;
    const states = await SlotState.find(filter).lean();
    res.json(states);
  } catch (err) {
    next(err);
  }
});

router.post('/slot-states', validate(slotStateSchema), async (req, res, next) => {
  try {
    const { facilityId, facilitySlug, level, slotId, state, reason } = req.validatedBody;
    const facilityDoc = mongoose.Types.ObjectId.isValid(facilityId)
      ? await Facility.findById(facilityId)
      : await Facility.findOne({ slug: facilityId });

    if (!facilityDoc) {
      return res.status(404).json({ error: 'Facility not found' });
    }

    if (state === 'available') {
      await SlotState.findOneAndDelete({
        facility: facilityDoc._id,
        level,
        slotId,
      });
      return res.json({ ok: true, state: 'available', slotId, level });
    }

    const updated = await SlotState.findOneAndUpdate(
      { facility: facilityDoc._id, level, slotId },
      {
        facility: facilityDoc._id,
        facilitySlug: facilitySlug || facilityDoc.slug,
        level,
        slotId,
        state,
        reason: reason || '',
      },
      { upsert: true, new: true }
    );

    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

router.get('/insights', async (_req, res, next) => {
  try {
    const [zoneCounts, vehicleCounts, statusCounts] = await Promise.all([
      SearchLog.aggregate([
        { $match: { zone: { $exists: true, $ne: '', $ne: 'All' } } },
        { $group: { _id: '$zone', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Booking.aggregate([
        { $group: { _id: '$vehicle.type', count: { $sum: 1 } } },
      ]),
      Booking.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);
    res.json({ zoneCounts, vehicleCounts, statusCounts });
  } catch (err) {
    next(err);
  }
});

export default router;

