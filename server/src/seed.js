import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Facility from './models/Facility.js';
import Booking from './models/Booking.js';
import SearchLog from './models/SearchLog.js';
import SlotState from './models/SlotState.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const facilitiesPath = path.resolve(__dirname, '../../client/src/data/facilities.json');
const facilitiesData = JSON.parse(fs.readFileSync(facilitiesPath, 'utf-8'));

async function seed() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/parkease';
  await connectDB(mongoUri);
  console.log('Connected to MongoDB for seeding...');

  await Promise.all([
    Facility.deleteMany({}),
    Booking.deleteMany({}),
    SearchLog.deleteMany({}),
    SlotState.deleteMany({}),
  ]);

  const insertedFacilities = await Facility.insertMany(facilitiesData);
  const bySlug = Object.fromEntries(insertedFacilities.map((f) => [f.slug, f]));

  const now = new Date();
  const daysAgo = (d, h = 10) => {
    const dt = new Date(now);
    dt.setDate(dt.getDate() - d);
    dt.setHours(h, 0, 0, 0);
    return dt;
  };

  const demoBookings = [
    {
      bookingId: 'PE-261208-7K3Q',
      facility: bySlug['jaipur-mi-road-central-plaza']._id,
      facilitySlug: 'jaipur-mi-road-central-plaza',
      facilityName: 'MI Road Central Plaza',
      city: 'Jaipur',
      zone: 'MI Road',
      level: 'B1',
      slotId: 'B1-B3',
      owner: { name: 'Aarav Sharma', phone: '9829011223' },
      vehicle: { number: 'RJ14 AB 1234', type: 'car' },
      start: daysAgo(0, 14),
      end: daysAgo(0, 17),
      graceMinutes: 15,
      hours: 3,
      charge: { base: 120, peakSurcharge: 0, serviceFee: 10, total: 130 },
      status: 'active',
      clientId: 'demo-seed-client',
      createdAt: daysAgo(0, 13),
    },
    {
      bookingId: 'PE-261207-4M9P',
      facility: bySlug['jaipur-c-scheme-galleria-lot']._id,
      facilitySlug: 'jaipur-c-scheme-galleria-lot',
      facilityName: 'C-Scheme Galleria Lot',
      city: 'Jaipur',
      zone: 'C-Scheme',
      level: 'G',
      slotId: 'G-C2',
      owner: { name: 'Meera Rathore', phone: '9829445566' },
      vehicle: { number: 'RJ14 CD 8890', type: 'ev' },
      start: daysAgo(1, 10),
      end: daysAgo(1, 14),
      graceMinutes: 30,
      hours: 4,
      charge: { base: 200, peakSurcharge: 50, serviceFee: 10, total: 260 },
      status: 'completed',
      clientId: 'demo-seed-client',
      createdAt: daysAgo(1, 9),
    },
    {
      bookingId: 'PE-261206-9R2X',
      facility: bySlug['jaipur-malviya-nagar-wtp-annex']._id,
      facilitySlug: 'jaipur-malviya-nagar-wtp-annex',
      facilityName: 'World Trade Park Annex',
      city: 'Jaipur',
      zone: 'Malviya Nagar',
      level: 'B1',
      slotId: 'B1-C4',
      owner: { name: 'Rohan Jain', phone: '9784012345' },
      vehicle: { number: 'RJ14 EF 4521', type: 'suv' },
      start: daysAgo(2, 18),
      end: daysAgo(2, 21),
      graceMinutes: 15,
      hours: 3,
      charge: { base: 169, peakSurcharge: 42, serviceFee: 10, total: 221 },
      status: 'completed',
      clientId: 'demo-seed-client',
      createdAt: daysAgo(2, 16),
    },
    {
      bookingId: 'PE-261205-2W8N',
      facility: bySlug['jaipur-vaishali-boulevard-deck']._id,
      facilitySlug: 'jaipur-vaishali-boulevard-deck',
      facilityName: 'Vaishali Boulevard Deck',
      city: 'Jaipur',
      zone: 'Vaishali Nagar',
      level: 'G',
      slotId: 'G-B4',
      owner: { name: 'Neha Verma', phone: '9414098765' },
      vehicle: { number: 'RJ14 GH 3012', type: 'bike' },
      start: daysAgo(3, 11),
      end: daysAgo(3, 13),
      graceMinutes: 15,
      hours: 2,
      charge: { base: 30, peakSurcharge: 0, serviceFee: 10, total: 40 },
      status: 'cancelled',
      clientId: 'demo-seed-client',
      createdAt: daysAgo(3, 10),
    },
    {
      bookingId: 'PE-261208-6T5L',
      facility: bySlug['delhi-cp-inner-circle-vault']._id,
      facilitySlug: 'delhi-cp-inner-circle-vault',
      facilityName: 'CP Inner Circle Vault',
      city: 'Delhi',
      zone: 'Connaught Place',
      level: 'B1',
      slotId: 'B1-B2',
      owner: { name: 'Kabir Malhotra', phone: '9811022334' },
      vehicle: { number: 'DL01 CA 9901', type: 'car' },
      start: daysAgo(-1, 15),
      end: daysAgo(-1, 18),
      graceMinutes: 15,
      hours: 3,
      charge: { base: 180, peakSurcharge: 0, serviceFee: 10, total: 190 },
      status: 'upcoming',
      clientId: 'demo-seed-client',
      createdAt: daysAgo(0, 11),
    },
  ];

  await Booking.insertMany(demoBookings);

  const demoLogs = [
    { clientId: 'demo-seed-client', city: 'Jaipur', zone: 'MI Road', vehicleType: 'car', resultCount: 1, eventType: 'search' },
    { clientId: 'demo-seed-client', city: 'Jaipur', zone: 'C-Scheme', vehicleType: 'ev', resultCount: 1, eventType: 'search' },
    { clientId: 'demo-seed-client', city: 'Jaipur', zone: 'Malviya Nagar', vehicleType: 'suv', resultCount: 1, eventType: 'search' },
    { clientId: 'demo-seed-client', city: 'Jaipur', zone: 'MI Road', vehicleType: 'car', resultCount: 1, eventType: 'slot_view', facilitySlug: 'jaipur-mi-road-central-plaza' },
    { clientId: 'demo-seed-client', city: 'Delhi', zone: 'Connaught Place', vehicleType: 'car', resultCount: 1, eventType: 'search' },
    { clientId: 'demo-seed-client', city: 'Bengaluru', zone: 'Indiranagar', vehicleType: 'car', resultCount: 1, eventType: 'search' },
  ];

  await SearchLog.insertMany(demoLogs);

  await SlotState.create({
    facility: bySlug['jaipur-mi-road-central-plaza']._id,
    facilitySlug: 'jaipur-mi-road-central-plaza',
    level: 'B1',
    slotId: 'B1-D1',
    state: 'maintenance',
    reason: 'Sensor calibration',
  });

  console.log(`Seeded ${insertedFacilities.length} facilities, ${demoBookings.length} bookings, and ${demoLogs.length} search logs.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

