import React, { useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';
import { CheckCircle, Ticket, ArrowCounterClockwise, XCircle } from '@phosphor-icons/react';
import { useParking } from '../context/ParkingContext';
import { useBookings } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';
import { calculateCharge } from '../lib/pricing';
import { getLotOccupancyAtHour } from '../data/seedOccupancy';
import { TicketStub } from '../components/parking/TicketStub';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Chip } from '../components/ui/Chip';
import { DataTable } from '../components/ui/DataTable';
import { Modal } from '../components/ui/Modal';
import { Reveal } from '../components/ui/Reveal';

const PLATE_REGEX = /^[A-Z]{2}\s?\d{1,2}\s?[A-Z]{1,3}\s?\d{4}$/i;

export default function Reservations() {
  const { facilities } = useParking();
  const { bookings, draft, setDraft, createBooking, cancelBooking } = useBookings();
  const { user } = useAuth();

  const defaultLot = useMemo(
    () => facilities.find((f) => f.slug === draft?.facilitySlug) || facilities[0],
    [facilities, draft?.facilitySlug]
  );

  const [step, setStep] = useState(1);
  const [ownerName, setOwnerName] = useState(user?.name || '');
  const [ownerPhone, setOwnerPhone] = useState(user?.phone || '');

  useEffect(() => {
    if (user) {
      setOwnerName((prev) => prev || user.name || '');
      setOwnerPhone((prev) => prev || user.phone || '');
    }
  }, [user]);
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleType, setVehicleType] = useState(draft?.vehicleType || 'car');

  const [facilitySlug, setFacilitySlug] = useState(draft?.facilitySlug || defaultLot?.slug || '');
  const [level, setLevel] = useState(draft?.level || 'B1');
  const [slotId, setSlotId] = useState(draft?.slotId || 'B1-B2');
  const [dateStr, setDateStr] = useState(draft?.dateStr || format(new Date(), 'yyyy-MM-dd'));
  const [timeStr, setTimeStr] = useState(draft?.timeStr || '14:00');
  const [graceMinutes, setGraceMinutes] = useState(15);
  const [hours, setHours] = useState(draft?.hours || 2);

  const [errors, setErrors] = useState({});
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [ticketModalBooking, setTicketModalBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const activeLot = useMemo(
    () => facilities.find((f) => f.slug === facilitySlug) || defaultLot,
    [facilities, facilitySlug, defaultLot]
  );

  const startDateTime = useMemo(() => {
    const dt = new Date(`${dateStr}T${timeStr}:00`);
    return Number.isNaN(dt.getTime()) ? new Date() : dt;
  }, [dateStr, timeStr]);

  const endDateTime = useMemo(
    () => new Date(startDateTime.getTime() + hours * 60 * 60 * 1000),
    [startDateTime, hours]
  );

  const predictedOccupancy = activeLot
    ? getLotOccupancyAtHour(activeLot, startDateTime.getHours())
    : 0.45;

  const pricing = useMemo(() => {
    if (!activeLot) return { base: 0, peakSurcharge: 0, serviceFee: 10, total: 10 };
    return calculateCharge({
      ratePerHour: activeLot.ratePerHour,
      dailyCap: activeLot.dailyCap,
      vehicleType,
      hours,
      predictedOccupancy,
    });
  }, [activeLot, vehicleType, hours, predictedOccupancy]);

  const validateStep1 = () => {
    const nextErrors = {};
    if (ownerName.trim().length < 2) nextErrors.ownerName = 'Enter full name (min 2 characters).';
    if (!/^\d{10}$/.test(ownerPhone.replace(/\D/g, ''))) {
      nextErrors.ownerPhone = 'Enter a valid 10-digit mobile number.';
    }
    if (!PLATE_REGEX.test(vehicleNumber.trim())) {
      nextErrors.vehicleNumber = 'Use Indian format, e.g. RJ14 AB 1234.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleConfirm = async () => {
    if (!activeLot) return;
    setSubmitting(true);
    try {
      const created = await createBooking({
        facilityId: activeLot._id,
        facilitySlug: activeLot.slug,
        facilityName: activeLot.name,
        city: activeLot.city,
        zone: activeLot.zone,
        level,
        slotId,
        owner: { name: ownerName.trim(), phone: ownerPhone.trim() },
        vehicle: { number: vehicleNumber.trim().toUpperCase(), type: vehicleType },
        start: startDateTime.toISOString(),
        end: endDateTime.toISOString(),
        graceMinutes,
        hours,
        charge: pricing,
      });
      setConfirmedBooking(created);
      setDraft(null);
      setStep(3);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRebook = (b) => {
    setFacilitySlug(b.facilitySlug || activeLot?.slug);
    setLevel(b.level);
    setSlotId(b.slotId);
    setVehicleType(b.vehicle?.type || 'car');
    setVehicleNumber(b.vehicle?.number || '');
    setOwnerName(b.owner?.name || '');
    setOwnerPhone(b.owner?.phone || '');
    setHours(b.hours || 2);
    setConfirmedBooking(null);
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'all') return bookings;
    return bookings.filter((b) => b.status === statusFilter);
  }, [bookings, statusFilter]);

  const columns = [
    {
      key: 'bookingId',
      label: 'Ticket ID',
      render: (row) => <span className="font-mono font-medium">{row.bookingId}</span>,
    },
    {
      key: 'facilityName',
      label: 'Facility & Bay',
      render: (row) => (
        <div>
          <p className="font-semibold">{row.facilityName}</p>
          <p className="font-mono text-xs text-moss/75">
            {row.level} · {row.slotId}
          </p>
        </div>
      ),
    },
    {
      key: 'vehicle',
      label: 'Vehicle',
      render: (row) => (
        <span className="font-mono text-xs uppercase">
          {row.vehicle?.number} ({row.vehicle?.type})
        </span>
      ),
    },
    {
      key: 'start',
      label: 'Window',
      render: (row) => (
        <span className="text-xs">
          {format(new Date(row.start), 'dd MMM, HH:mm')} ({row.hours}h)
        </span>
      ),
    },
    {
      key: 'total',
      label: 'Total',
      render: (row) => <span className="font-mono font-medium">Rs {row.charge?.total}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge tone={row.status}>{row.status}</Badge>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => setTicketModalBooking(row)}>
            <Ticket size={14} weight="bold" /> Ticket
          </Button>
          <Button size="sm" variant="ghost" onClick={() => handleRebook(row)}>
            <ArrowCounterClockwise size={14} weight="bold" /> Rebook
          </Button>
          {row.status !== 'cancelled' && row.status !== 'completed' && (
            <Button size="sm" variant="danger" onClick={() => setCancelTarget(row)}>
              <XCircle size={14} weight="bold" /> Cancel
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="paper-grain min-h-screen bg-paper py-10">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="border-b-2 border-moss pb-6">
          <p className="font-mono text-xs uppercase tracking-widest text-olive">
            Reservation Flow
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-moss sm:text-4xl">
            Lock your slot & manage passes
          </h1>
        </div>

        {/* 3-step stepper */}
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
          <section className="rounded-sm border-2 border-moss bg-vanilla p-6 shadow-hard">
            <div className="mb-6 grid grid-cols-3 gap-2 border-b-2 border-moss/25 pb-4 font-mono text-xs uppercase">
              {[
                { n: 1, label: '01. Vehicle' },
                { n: 2, label: '02. Window' },
                { n: 3, label: '03. Ticket' },
              ].map((s) => (
                <div
                  key={s.n}
                  className={`rounded-sm border-2 px-3 py-2 text-center font-medium ${
                    step === s.n
                      ? 'border-moss bg-jonquil text-ink'
                      : step > s.n
                        ? 'border-moss bg-olive text-vanilla'
                        : 'border-moss/30 bg-paper text-moss/70'
                  }`}
                >
                  {s.label}
                </div>
              ))}
            </div>

            {step === 1 && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-moss">Vehicle & driver details</h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="font-mono text-xs uppercase tracking-wider text-moss">
                      Owner Name
                    </span>
                    <input
                      type="text"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2.5 text-sm font-medium text-moss"
                    />
                    {errors.ownerName && (
                      <span className="mt-1 block text-xs font-semibold text-clay">
                        {errors.ownerName}
                      </span>
                    )}
                  </label>

                  <label className="block">
                    <span className="font-mono text-xs uppercase tracking-wider text-moss">
                      Mobile Number
                    </span>
                    <input
                      type="tel"
                      value={ownerPhone}
                      onChange={(e) => setOwnerPhone(e.target.value)}
                      placeholder="9829011223"
                      className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2.5 text-sm font-medium text-moss"
                    />
                    {errors.ownerPhone && (
                      <span className="mt-1 block text-xs font-semibold text-clay">
                        {errors.ownerPhone}
                      </span>
                    )}
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="font-mono text-xs uppercase tracking-wider text-moss">
                      Vehicle Number (Indian Plate)
                    </span>
                    <input
                      type="text"
                      value={vehicleNumber}
                      onChange={(e) => setVehicleNumber(e.target.value)}
                      placeholder="RJ14 AB 1234"
                      className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2.5 font-mono text-sm uppercase text-moss"
                    />
                    {errors.vehicleNumber && (
                      <span className="mt-1 block text-xs font-semibold text-clay">
                        {errors.vehicleNumber}
                      </span>
                    )}
                  </label>

                  <label className="block">
                    <span className="font-mono text-xs uppercase tracking-wider text-moss">
                      Vehicle Type
                    </span>
                    <select
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                      className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2.5 text-sm font-medium text-moss"
                    >
                      <option value="bike">Bike (0.5x)</option>
                      <option value="car">Car (1.0x)</option>
                      <option value="suv">SUV (1.25x)</option>
                      <option value="ev">EV (1.0x)</option>
                    </select>
                  </label>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    variant="primary"
                    onClick={() => {
                      if (validateStep1()) setStep(2);
                    }}
                  >
                    Continue to arrival window
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-moss">Arrival window & bay</h2>

                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="block sm:col-span-2">
                    <span className="font-mono text-xs uppercase tracking-wider text-moss">
                      Facility
                    </span>
                    <select
                      value={facilitySlug}
                      onChange={(e) => setFacilitySlug(e.target.value)}
                      className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2.5 text-sm font-medium text-moss"
                    >
                      {facilities.map((f) => (
                        <option key={f.slug} value={f.slug}>
                          {f.name} ({f.city} · Rs {f.ratePerHour}/hr)
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="font-mono text-xs uppercase tracking-wider text-moss">
                      Slot ID
                    </span>
                    <input
                      type="text"
                      value={slotId}
                      onChange={(e) => setSlotId(e.target.value.toUpperCase())}
                      className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2.5 font-mono text-sm uppercase text-moss"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-4">
                  <label className="block">
                    <span className="font-mono text-xs uppercase tracking-wider text-moss">
                      Date
                    </span>
                    <input
                      type="date"
                      value={dateStr}
                      onChange={(e) => setDateStr(e.target.value)}
                      className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2 text-sm font-medium text-moss"
                    />
                  </label>

                  <label className="block">
                    <span className="font-mono text-xs uppercase tracking-wider text-moss">
                      Arrival
                    </span>
                    <input
                      type="time"
                      value={timeStr}
                      onChange={(e) => setTimeStr(e.target.value)}
                      className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2 text-sm font-medium text-moss"
                    />
                  </label>

                  <label className="block">
                    <span className="font-mono text-xs uppercase tracking-wider text-moss">
                      Duration
                    </span>
                    <select
                      value={hours}
                      onChange={(e) => setHours(Number(e.target.value))}
                      className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2 text-sm font-medium text-moss"
                    >
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                        <option key={h} value={h}>
                          {h} {h === 1 ? 'hour' : 'hours'}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="font-mono text-xs uppercase tracking-wider text-moss">
                      Grace Window
                    </span>
                    <select
                      value={graceMinutes}
                      onChange={(e) => setGraceMinutes(Number(e.target.value))}
                      className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2 text-sm font-medium text-moss"
                    >
                      <option value={15}>15 mins</option>
                      <option value={30}>30 mins</option>
                      <option value={60}>60 mins</option>
                    </select>
                  </label>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    Back
                  </Button>
                  <Button variant="primary" disabled={submitting} onClick={handleConfirm}>
                    {submitting ? 'Confirming...' : `Confirm & pay Rs ${pricing.total}`}
                  </Button>
                </div>
              </div>
            )}

            {step === 3 && confirmedBooking && (
              <div className="space-y-5">
                <div className="flex items-center gap-2 text-olive">
                  <CheckCircle size={24} weight="bold" />
                  <h2 className="font-display text-2xl font-bold text-moss">
                    Reservation confirmed
                  </h2>
                </div>
                <TicketStub booking={confirmedBooking} />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setConfirmedBooking(null);
                    setStep(1);
                  }}
                >
                  Make another reservation
                </Button>
              </div>
            )}
          </section>

          {/* Charge summary sidebar */}
          <aside className="h-fit rounded-sm border-2 border-moss bg-arylide p-6 text-ink shadow-hard-sm">
            <p className="font-mono text-xs uppercase tracking-widest text-ink/80">
              Live Charge Summary
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold">
              {activeLot?.name || 'Select a facility'}
            </h3>
            <p className="mt-1 font-mono text-xs uppercase">
              Level {level} · Bay {slotId} · {hours}h
            </p>

            <div className="mt-5 space-y-2 border-y-2 border-moss/30 py-4 text-sm">
              <div className="flex justify-between">
                <span>Base parking ({vehicleType.toUpperCase()})</span>
                <span className="font-mono">Rs {pricing.base}</span>
              </div>
              <div className="flex justify-between">
                <span>Peak surcharge</span>
                <span className="font-mono">Rs {pricing.peakSurcharge}</span>
              </div>
              <div className="flex justify-between">
                <span>Service fee</span>
                <span className="font-mono">Rs {pricing.serviceFee}</span>
              </div>
            </div>

            <div className="mt-4 flex items-baseline justify-between">
              <span className="font-display text-lg font-bold">Total</span>
              <span className="font-mono text-3xl font-medium">Rs {pricing.total}</span>
            </div>
          </aside>
        </div>

        {/* Booking history table */}
        <Reveal>
          <section className="mt-14">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-extrabold text-moss sm:text-3xl">
              Booking History
            </h2>

            <div className="flex flex-wrap gap-2">
              {['all', 'upcoming', 'active', 'completed', 'cancelled'].map((st) => (
                <Chip
                  key={st}
                  active={statusFilter === st}
                  onClick={() => setStatusFilter(st)}
                >
                  {st.charAt(0).toUpperCase() + st.slice(1)}
                </Chip>
              ))}
            </div>
          </div>

          <DataTable
            columns={columns}
            rows={filteredBookings}
            keyField="bookingId"
            emptyMessage="No reservations yet. Pick a lot on the map to create your first pass."
          />
          </section>
        </Reveal>
      </div>

      {/* View Ticket Modal */}
      <Modal
        open={Boolean(ticketModalBooking)}
        onOpenChange={(open) => !open && setTicketModalBooking(null)}
        title="Parking Pass"
        maxWidth="max-w-xl"
      >
        <TicketStub booking={ticketModalBooking} />
      </Modal>

      {/* Cancel Confirm Modal */}
      <Modal
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title="Cancel reservation?"
        description={`This will release bay ${cancelTarget?.slotId} at ${cancelTarget?.facilityName}.`}
      >
        <div className="flex justify-end gap-3">
          <Button variant="outline" size="sm" onClick={() => setCancelTarget(null)}>
            Keep booking
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={async () => {
              if (cancelTarget) await cancelBooking(cancelTarget.bookingId);
              setCancelTarget(null);
            }}
          >
            Confirm cancel
          </Button>
        </div>
      </Modal>
    </div>
  );
}

