import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import * as Tabs from '@radix-ui/react-tabs';
import { format } from 'date-fns';
import { ArrowLeft, Minus, Plus, MapPin, Clock } from '@phosphor-icons/react';
import { useParking } from '../context/ParkingContext';
import { useBookings } from '../context/BookingContext';
import { getLotOccupancyAtHour, isSlotOccupiedSeeded } from '../data/seedOccupancy';
import { calculateCharge } from '../lib/pricing';
import { SlotGrid } from '../components/parking/SlotGrid';
import { Legend } from '../components/parking/Legend';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

const ROW_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function SlotMap() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { facilities, filters, logSearchEvent, fetchSlotStates, slotStatesByLot } = useParking();
  const { isSlotReserved, setDraft } = useBookings();

  const lot = useMemo(
    () => facilities.find((f) => f.slug === id || f._id === id) || facilities[0],
    [facilities, id]
  );

  const [activeLevelCode, setActiveLevelCode] = useState(lot?.levels?.[0]?.code || 'B1');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [dateStr, setDateStr] = useState(() => format(new Date(), 'yyyy-MM-dd'));
  const [timeStr, setTimeStr] = useState(() => {
    const h = Math.min(22, new Date().getHours() + 1);
    return `${String(h).padStart(2, '0')}:00`;
  });
  const [hours, setHours] = useState(2);
  const [vehicleType, setVehicleType] = useState(
    filters.vehicleType && filters.vehicleType !== 'all' ? filters.vehicleType : 'car'
  );

  useEffect(() => {
    if (!lot) return;
    setActiveLevelCode(lot.levels?.[0]?.code || 'B1');
    setSelectedSlot(null);
    fetchSlotStates(lot.slug);
    logSearchEvent(
      { ...filters, city: lot.city, zone: lot.zone, vehicleType },
      1,
      'slot_view',
      lot.slug
    );
  }, [lot?.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeLevel = useMemo(
    () => lot?.levels?.find((l) => l.code === activeLevelCode) || lot?.levels?.[0],
    [lot, activeLevelCode]
  );

  const startDateTime = useMemo(() => {
    const dt = new Date(`${dateStr}T${timeStr}:00`);
    return Number.isNaN(dt.getTime()) ? new Date() : dt;
  }, [dateStr, timeStr]);

  const endDateTime = useMemo(
    () => new Date(startDateTime.getTime() + hours * 60 * 60 * 1000),
    [startDateTime, hours]
  );

  const selectedHour = startDateTime.getHours();
  const isWeekend = startDateTime.getDay() === 0 || startDateTime.getDay() === 6;
  const predictedOccupancy = lot ? getLotOccupancyAtHour(lot, selectedHour, isWeekend) : 0.5;

  const adminStatesMap = useMemo(() => {
    const list = slotStatesByLot[lot?.slug] || [];
    const map = {};
    list.forEach((s) => {
      if (s.level === activeLevelCode) {
        map[s.slotId] = s.state;
      }
    });
    return map;
  }, [slotStatesByLot, lot?.slug, activeLevelCode]);

  const slotStatesMap = useMemo(() => {
    if (!lot || !activeLevel) return {};
    const map = {};
    const rows = activeLevel.rows || 4;
    const cols = activeLevel.cols || 6;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const slotId = `${activeLevel.code}-${ROW_LETTERS[r]}${c + 1}`;
        const idx = r * cols + c;
        if (adminStatesMap[slotId]) {
          map[slotId] = adminStatesMap[slotId];
        } else if (isSlotReserved(lot.slug, activeLevel.code, slotId, startDateTime, endDateTime)) {
          map[slotId] = 'reserved';
        } else if (isSlotOccupiedSeeded(lot, activeLevel.code, idx, selectedHour, isWeekend)) {
          map[slotId] = 'occupied';
        } else {
          map[slotId] = 'available';
        }
      }
    }
    return map;
  }, [lot, activeLevel, adminStatesMap, isSlotReserved, startDateTime, endDateTime, selectedHour, isWeekend]);

  const pricing = useMemo(() => {
    if (!lot) return { base: 0, peakSurcharge: 0, serviceFee: 10, total: 10 };
    return calculateCharge({
      ratePerHour: lot.ratePerHour,
      dailyCap: lot.dailyCap,
      vehicleType,
      hours,
      predictedOccupancy,
    });
  }, [lot, vehicleType, hours, predictedOccupancy]);

  const handleReserve = () => {
    if (!selectedSlot || !lot) return;
    setDraft({
      facilityId: lot._id,
      facilitySlug: lot.slug,
      facilityName: lot.name,
      city: lot.city,
      zone: lot.zone,
      ratePerHour: lot.ratePerHour,
      dailyCap: lot.dailyCap,
      level: activeLevel.code,
      slotId: selectedSlot.id,
      dateStr,
      timeStr,
      hours,
      vehicleType,
      predictedOccupancy,
      charge: pricing,
    });
    navigate('/reservations');
  };

  if (!lot) return null;

  return (
    <div className="paper-grain min-h-screen bg-paper py-10">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <Link
          to="/search"
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-moss hover:underline"
        >
          <ArrowLeft size={14} weight="bold" /> Back to directory
        </Link>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b-2 border-moss pb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-olive">
              {lot.city} · {lot.zone}
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-moss sm:text-4xl">
              {lot.name}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-4 text-sm text-moss/85">
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={15} weight="bold" /> {lot.address}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock size={15} weight="bold" />{' '}
                {lot.openHours?.is24x7
                  ? 'Open 24x7'
                  : `${lot.openHours?.open} – ${lot.openHours?.close}`}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Badge tone="jonquil">Rs {lot.ratePerHour}/hr</Badge>
            <Badge tone="neutral">Cap Rs {lot.dailyCap}</Badge>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-4">
            <Tabs.Root
              value={activeLevelCode}
              onValueChange={(val) => {
                setActiveLevelCode(val);
                setSelectedSlot(null);
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Tabs.List
                  aria-label="Parking levels"
                  className="inline-flex rounded-sm border-2 border-moss bg-vanilla p-1"
                >
                  {(lot.levels || []).map((lvl) => (
                    <Tabs.Trigger
                      key={lvl.code}
                      value={lvl.code}
                      className="rounded-sm px-4 py-1.5 font-mono text-xs font-medium uppercase text-moss data-[state=active]:bg-jonquil data-[state=active]:text-ink"
                    >
                      {lvl.name} ({lvl.code})
                    </Tabs.Trigger>
                  ))}
                </Tabs.List>

                <span className="font-mono text-xs text-moss/80">
                  Predicted {Math.round(predictedOccupancy * 100)}% full at {timeStr}
                </span>
              </div>
            </Tabs.Root>

            <Legend />

            {activeLevel && (
              <SlotGrid
                level={activeLevel}
                slotStatesMap={slotStatesMap}
                selectedSlotId={selectedSlot?.id}
                onSelectSlot={(slot) => setSelectedSlot(slot)}
              />
            )}
          </div>

          {/* Right-side reservation calculator */}
          <aside className="h-fit rounded-sm border-2 border-moss bg-vanilla p-6 shadow-hard">
            <h2 className="font-display text-2xl font-bold text-moss">
              {selectedSlot ? `Bay ${selectedSlot.id}` : 'Select a bay on the map'}
            </h2>
            <p className="mt-1 text-sm text-moss/80">
              {selectedSlot
                ? `Level ${activeLevel?.name}${selectedSlot.accessible ? ' · Accessible bay' : ''}${selectedSlot.ev ? ' · EV charger' : ''}`
                : 'Click any Olive bay on the grid to lock your arrival window.'}
            </p>

            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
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
                    Arrival Time
                  </span>
                  <input
                    type="time"
                    value={timeStr}
                    onChange={(e) => setTimeStr(e.target.value)}
                    className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2 text-sm font-medium text-moss"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="block font-mono text-xs uppercase tracking-wider text-moss">
                    Duration
                  </span>
                  <div className="mt-1 flex items-center justify-between rounded-sm border-2 border-moss bg-paper px-2 py-1.5">
                    <button
                      type="button"
                      aria-label="Decrease hours"
                      onClick={() => setHours((h) => Math.max(1, h - 1))}
                      className="rounded-sm p-1 text-moss hover:bg-vanilla"
                    >
                      <Minus size={15} weight="bold" />
                    </button>
                    <span className="font-mono text-sm font-medium text-moss">{hours}h</span>
                    <button
                      type="button"
                      aria-label="Increase hours"
                      onClick={() => setHours((h) => Math.min(12, h + 1))}
                      className="rounded-sm p-1 text-moss hover:bg-vanilla"
                    >
                      <Plus size={15} weight="bold" />
                    </button>
                  </div>
                </div>

                <label className="block">
                  <span className="font-mono text-xs uppercase tracking-wider text-moss">
                    Vehicle
                  </span>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2 text-sm font-medium text-moss"
                  >
                    {(lot.vehicleTypes || ['bike', 'car', 'suv', 'ev']).map((v) => (
                      <option key={v} value={v}>
                        {v.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="space-y-2 border-y-2 border-moss/25 py-4 text-sm">
                <div className="flex justify-between">
                  <span>Base ({hours}h × {vehicleType.toUpperCase()})</span>
                  <span className="font-mono">Rs {pricing.base}</span>
                </div>
                <div className="flex justify-between">
                  <span>Peak surcharge {predictedOccupancy >= 0.8 ? '(25%)' : '(none)'}</span>
                  <span className="font-mono">Rs {pricing.peakSurcharge}</span>
                </div>
                <div className="flex justify-between">
                  <span>Platform service fee</span>
                  <span className="font-mono">Rs {pricing.serviceFee}</span>
                </div>
                <div className="flex justify-between border-t-2 border-moss/25 pt-2 text-base font-bold">
                  <span>Total payable</span>
                  <span className="font-mono">Rs {pricing.total}</span>
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                disabled={!selectedSlot}
                onClick={handleReserve}
                className="w-full"
              >
                {selectedSlot ? `Reserve slot ${selectedSlot.id}` : 'Select a bay first'}
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

