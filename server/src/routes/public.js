import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import Facility from '../models/Facility.js';
import Booking from '../models/Booking.js';
import SearchLog from '../models/SearchLog.js';
import SlotState from '../models/SlotState.js';
import { validate } from '../middleware/validate.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

const bookingSchema = z.object({
  bookingId: z.string().min(4),
  facilityId: z.string().optional(),
  facilitySlug: z.string().optional(),
  facilityName: z.string().min(1),
  city: z.string().optional(),
  zone: z.string().optional(),
  level: z.string().min(1),
  slotId: z.string().min(1),
  owner: z.object({
    name: z.string().min(2),
    phone: z.string().min(8),
  }),
  vehicle: z.object({
    number: z.string().min(4),
    type: z.enum(['bike', 'car', 'suv', 'ev']),
  }),
  start: z.string().or(z.date()),
  end: z.string().or(z.date()),
  graceMinutes: z.number().int().min(0).max(120).optional(),
  hours: z.number().min(1).max(24),
  charge: z.object({
    base: z.number().min(0),
    peakSurcharge: z.number().min(0),
    serviceFee: z.number().min(0),
    total: z.number().min(0),
  }),
  status: z.enum(['upcoming', 'active', 'completed', 'cancelled']).optional(),
  clientId: z.string().optional(),
});

const searchLogSchema = z.object({
  clientId: z.string().optional(),
  city: z.string().optional(),
  zone: z.string().optional(),
  vehicleType: z.string().optional(),
  filters: z.any().optional(),
  resultCount: z.number().int().min(0).optional(),
  eventType: z.enum(['search', 'slot_view']).optional(),
  facilitySlug: z.string().optional(),
});

router.get('/facilities', async (req, res, next) => {
  try {
    const query = {};
    if (req.query.city && req.query.city !== 'All') query.city = req.query.city;
    if (req.query.zone && req.query.zone !== 'All') query.zone = req.query.zone;
    const facilities = await Facility.find(query).sort({ city: 1, name: 1 }).lean();
    res.json(facilities);
  } catch (err) {
    next(err);
  }
});

router.get('/facilities/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const facility = mongoose.Types.ObjectId.isValid(id)
      ? await Facility.findById(id).lean()
      : await Facility.findOne({ slug: id }).lean();
    if (!facility) return res.status(404).json({ error: 'Facility not found' });
    return res.json(facility);
  } catch (err) {
    return next(err);
  }
});

router.get('/slot-states/:facilityKey', async (req, res, next) => {
  try {
    const { facilityKey } = req.params;
    const query = mongoose.Types.ObjectId.isValid(facilityKey)
      ? { facility: facilityKey }
      : { facilitySlug: facilityKey };
    const states = await SlotState.find(query).lean();
    res.json(states);
  } catch (err) {
    next(err);
  }
});

router.post('/bookings', optionalAuth, validate(bookingSchema), async (req, res, next) => {
  try {
    const data = req.validatedBody;
    let facilityDoc = null;
    if (data.facilityId && mongoose.Types.ObjectId.isValid(data.facilityId)) {
      facilityDoc = await Facility.findById(data.facilityId);
    } else if (data.facilitySlug) {
      facilityDoc = await Facility.findOne({ slug: data.facilitySlug });
    }

    const existing = await Booking.findOne({ bookingId: data.bookingId });
    if (existing) {
      return res.status(200).json(existing);
    }

    const booking = await Booking.create({
      bookingId: data.bookingId,
      facility: facilityDoc?._id,
      facilitySlug: data.facilitySlug || facilityDoc?.slug,
      facilityName: data.facilityName,
      city: data.city || facilityDoc?.city || 'Jaipur',
      zone: data.zone || facilityDoc?.zone || '',
      level: data.level,
      slotId: data.slotId,
      owner: data.owner,
      vehicle: data.vehicle,
      start: new Date(data.start),
      end: new Date(data.end),
      graceMinutes: data.graceMinutes ?? 15,
      hours: data.hours,
      charge: data.charge,
      status: data.status || 'upcoming',
      user: req.user?.id && mongoose.Types.ObjectId.isValid(req.user.id) ? req.user.id : undefined,
      clientId: data.clientId || 'anonymous',
    });

    return res.status(201).json(booking);
  } catch (err) {
    return next(err);
  }
});

router.get('/bookings', optionalAuth, async (req, res, next) => {
  try {
    const query = {};
    if (req.user?.id && mongoose.Types.ObjectId.isValid(req.user.id)) {
      query.$or = [
        { user: req.user.id },
        ...(req.query.clientId ? [{ clientId: req.query.clientId }] : []),
      ];
    } else if (req.query.clientId) {
      query.clientId = req.query.clientId;
    } else {
      return res.json([]);
    }
    const bookings = await Booking.find(query).sort({ createdAt: -1 }).limit(100).lean();
    return res.json(bookings);
  } catch (err) {
    return next(err);
  }
});

router.patch('/bookings/:id/cancel', async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { bookingId: id };
    const booking = await Booking.findOneAndUpdate(
      filter,
      { status: 'cancelled' },
      { new: true }
    );
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    return res.json(booking);
  } catch (err) {
    return next(err);
  }
});

router.post('/search-logs', validate(searchLogSchema), async (req, res, next) => {
  try {
    const log = await SearchLog.create(req.validatedBody);
    res.status(201).json(log);
  } catch (err) {
    next(err);
  }
});

router.get('/insights/aggregate', async (_req, res, next) => {
  try {
    const [zoneAgg, bookings] = await Promise.all([
      SearchLog.aggregate([
        { $match: { zone: { $exists: true, $ne: '', $ne: 'All' } } },
        { $group: { _id: '$zone', count: { $sum: 1 } } },
      ]),
      Booking.find({ status: { $ne: 'cancelled' } }).select('hours').lean(),
    ]);

    const zoneCounts = {};
    zoneAgg.forEach((z) => {
      zoneCounts[z._id] = (zoneCounts[z._id] || 0) + z.count;
    });

    const durationBuckets = {
      '1h': 0,
      '2h': 0,
      '3-4h': 0,
      '5-8h': 0,
      'Full day': 0,
    };
    bookings.forEach((b) => {
      const k =
        b.hours <= 1
          ? '1h'
          : b.hours <= 2
            ? '2h'
            : b.hours <= 4
              ? '3-4h'
              : b.hours <= 8
                ? '5-8h'
                : 'Full day';
      durationBuckets[k] += 1;
    });

    res.json({ zoneCounts, durationBuckets });
  } catch (err) {
    next(err);
  }
});

export default router;

