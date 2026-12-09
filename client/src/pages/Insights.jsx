import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  ReferenceArea,
  CartesianGrid,
} from 'recharts';
import * as Switch from '@radix-ui/react-switch';
import { ArrowRight } from '@phosphor-icons/react';
import { useParking } from '../context/ParkingContext';
import { useBookings } from '../context/BookingContext';
import { buildOccupancy } from '../data/seedOccupancy';
import {
  peakWindows,
  suggestWindows,
  topZones,
  durationBuckets,
  buildHeatmapData,
} from '../lib/insights';
import { apiFetch } from '../lib/api';
import { calculateCharge } from '../lib/pricing';
import { ChartCard } from '../components/charts/ChartCard';
import { Heatmap } from '../components/charts/Heatmap';
import { Button } from '../components/ui/Button';
import { Reveal } from '../components/ui/Reveal';

export default function Insights() {
  const navigate = useNavigate();
  const { facilities, searchLogs } = useParking();
  const { bookings, setDraft } = useBookings();

  const [selectedSlug, setSelectedSlug] = useState(facilities[0]?.slug || '');
  const [isWeekend, setIsWeekend] = useState(false);
  const [remoteAgg, setRemoteAgg] = useState(null);

  useEffect(() => {
    apiFetch('/insights/aggregate')
      .then((data) => setRemoteAgg(data))
      .catch(() => {
        // Offline-first fallback
      });
  }, []);

  const activeLot = useMemo(
    () => facilities.find((f) => f.slug === selectedSlug) || facilities[0],
    [facilities, selectedSlug]
  );

  const occupancySeries = useMemo(
    () => (activeLot ? buildOccupancy(activeLot, isWeekend) : []),
    [activeLot, isWeekend]
  );

  const lineData = useMemo(
    () =>
      occupancySeries.map((val, h) => ({
        hour: `${String(h).padStart(2, '0')}:00`,
        h,
        pct: Math.round(val * 100),
      })),
    [occupancySeries]
  );

  const peaks = useMemo(() => peakWindows(occupancySeries), [occupancySeries]);
  const suggestions = useMemo(
    () => (activeLot ? suggestWindows(occupancySeries, activeLot.ratePerHour) : []),
    [occupancySeries, activeLot]
  );

  const zoneChartData = useMemo(() => {
    const baseSeed = remoteAgg?.zoneCounts || {};
    return topZones(searchLogs, baseSeed);
  }, [searchLogs, remoteAgg]);

  const durationChartData = useMemo(() => {
    const baseSeed = remoteAgg?.durationBuckets || {};
    return durationBuckets(bookings, baseSeed);
  }, [bookings, remoteAgg]);

  const heatmapRows = useMemo(
    () => buildHeatmapData(facilities, isWeekend),
    [facilities, isWeekend]
  );

  const handleBookSuggested = (pick) => {
    if (!activeLot) return;
    const timeStr = `${String(pick.from).padStart(2, '0')}:00`;
    const charge = calculateCharge({
      ratePerHour: activeLot.ratePerHour,
      dailyCap: activeLot.dailyCap,
      vehicleType: 'car',
      hours: 2,
      predictedOccupancy: pick.occupancy,
    });
    setDraft({
      facilityId: activeLot._id,
      facilitySlug: activeLot.slug,
      facilityName: activeLot.name,
      city: activeLot.city,
      zone: activeLot.zone,
      ratePerHour: activeLot.ratePerHour,
      dailyCap: activeLot.dailyCap,
      level: activeLot.levels?.[0]?.code || 'B1',
      slotId: `${activeLot.levels?.[0]?.code || 'B1'}-B2`,
      timeStr,
      hours: 2,
      vehicleType: 'car',
      predictedOccupancy: pick.occupancy,
      charge,
    });
    navigate('/reservations');
  };

  return (
    <div className="paper-grain min-h-screen bg-paper py-10">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-moss pb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-olive">
              Rule-Based Analytics Engine
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-moss sm:text-4xl">
              Parking Intelligence
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-moss/85">
              Synthesizes deterministic hourly occupancy curves with your live search logs and
              reservation history. Designed so an ML model can drop in later.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-sm border-2 border-moss bg-vanilla px-4 py-3 shadow-hard-sm">
            <label className="flex items-center gap-2 text-sm font-semibold text-moss">
              <span className="font-mono text-xs uppercase">Lot</span>
              <select
                aria-label="Select facility for insights"
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="rounded-sm border border-moss bg-paper px-2.5 py-1 text-sm font-semibold text-moss"
              >
                {facilities.map((f) => (
                  <option key={f.slug} value={f.slug}>
                    {f.name} ({f.city})
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase text-moss">Weekday</span>
              <Switch.Root
                checked={isWeekend}
                onCheckedChange={setIsWeekend}
                aria-label="Toggle weekday or weekend occupancy"
                className="relative h-6 w-11 rounded-pill border-2 border-moss bg-paper data-[state=checked]:bg-olive"
              >
                <Switch.Thumb className="block h-4 w-4 translate-x-0.5 rounded-pill border border-moss bg-jonquil transition-transform data-[state=checked]:translate-x-5" />
              </Switch.Root>
              <span className="font-mono text-xs uppercase text-moss">Weekend</span>
            </div>
          </div>
        </div>

        {/* Block 5: Suggested calm windows */}
        <section className="mt-8">
          <h2 className="font-display text-2xl font-bold text-moss">
            Suggested available time slots for {activeLot?.name}
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {suggestions.length === 0 ? (
              <div className="rounded-sm border-2 border-moss bg-vanilla p-5 text-sm text-moss md:col-span-3">
                Demand stays elevated across daytime hours. Try toggling Weekday/Weekend or another lot.
              </div>
            ) : (
              suggestions.map((pick) => (
                <div
                  key={pick.from}
                  className="flex flex-col justify-between rounded-sm border-2 border-moss bg-jonquil p-5 text-ink shadow-hard-sm"
                >
                  <div>
                    <p className="font-mono text-xs uppercase tracking-widest text-ink/80">
                      Calm Window · {Math.round(pick.occupancy * 100)}% full
                    </p>
                    <p className="mt-2 font-display text-xl font-bold">
                      {activeLot?.name} is calmest {String(pick.from).padStart(2, '0')}:00 –{' '}
                      {String(pick.to).padStart(2, '0')}:00
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      Save about Rs {pick.saving} per hour (no peak surcharge).
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleBookSuggested(pick)}
                    className="mt-4 w-fit"
                  >
                    Book this window <ArrowRight size={14} weight="bold" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Block 1 & 2 */}
        <Reveal className="mt-8 grid gap-6 lg:grid-cols-2">
          <ChartCard
            title="Frequently searched parking areas"
            subtitle="Top 6 zones · Seeded + live search logs"
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={zoneChartData} layout="vertical" margin={{ left: 20, right: 16 }}>
                  <CartesianGrid stroke="#254E06" strokeOpacity={0.15} horizontal={false} />
                  <XAxis type="number" stroke="#254E06" fontSize={12} />
                  <YAxis type="category" dataKey="zone" stroke="#254E06" fontSize={12} width={110} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FBF6DF',
                      border: '2px solid #254E06',
                      borderRadius: '4px',
                      color: '#254E06',
                    }}
                  />
                  <Bar dataKey="count" fill="#7E8407" stroke="#254E06" strokeWidth={1.5} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard
            title="Preferred parking durations"
            subtitle="Booking length distribution"
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={durationChartData} margin={{ top: 8, right: 16, left: -12 }}>
                  <CartesianGrid stroke="#254E06" strokeOpacity={0.15} vertical={false} />
                  <XAxis dataKey="bucket" stroke="#254E06" fontSize={12} />
                  <YAxis stroke="#254E06" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FBF6DF',
                      border: '2px solid #254E06',
                      borderRadius: '4px',
                      color: '#254E06',
                    }}
                  />
                  <Bar dataKey="count" fill="#EAD465" stroke="#254E06" strokeWidth={1.5} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </Reveal>

        {/* Block 3: 24-hour demand curve with Jonquil peak bands */}
        <Reveal className="mt-6">
          <ChartCard
            title={`Peak simulated demand times — ${activeLot?.name}`}
            subtitle={`${isWeekend ? 'Weekend' : 'Weekday'} 24-hour curve · Peak bands (>=75%) highlighted`}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData} margin={{ top: 10, right: 16, left: -12 }}>
                  <CartesianGrid stroke="#254E06" strokeOpacity={0.15} />
                  {peaks.map(([from, to], idx) => (
                    <ReferenceArea
                      key={idx}
                      x1={`${String(from).padStart(2, '0')}:00`}
                      x2={`${String(to).padStart(2, '0')}:00`}
                      fill="#EAC800"
                      fillOpacity={0.4}
                    />
                  ))}
                  <XAxis dataKey="hour" stroke="#254E06" fontSize={11} interval={2} />
                  <YAxis stroke="#254E06" fontSize={12} domain={[0, 100]} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FBF6DF',
                      border: '2px solid #254E06',
                      borderRadius: '4px',
                      color: '#254E06',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="pct"
                    stroke="#254E06"
                    strokeWidth={3}
                    dot={{ r: 3, fill: '#7E8407', stroke: '#254E06' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </Reveal>

        {/* Block 4: Heatmap */}
        <Reveal className="mt-6">
          <ChartCard
            title="Parking usage patterns across lots"
            subtitle="24-hour occupancy matrix (%) · Vanilla (calm) to Dark Moss (peak)"
          >
            <Heatmap rows={heatmapRows} />
          </ChartCard>
        </Reveal>
      </div>
    </div>
  );
}

