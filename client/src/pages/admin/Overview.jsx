import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { apiFetch } from '../../lib/api';
import { StatTile } from '../../components/ui/StatTile';
import { ChartCard } from '../../components/charts/ChartCard';

export default function Overview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/admin/overview')
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <div className="rounded-sm border-2 border-clay bg-paper p-5 text-sm font-semibold text-clay">
        Could not load overview: {error}
      </div>
    );
  }

  if (!data) {
    return <p className="font-mono text-sm text-moss">Loading live metrics...</p>;
  }

  const { kpis, perDay, revenueByLot, topZones } = data;

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-olive">
          MongoDB Live Telemetry
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-moss">
          Operations Overview
        </h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatTile label="Total Bookings" value={kpis.totalBookings} accent="jonquil" />
        <StatTile label="Revenue" value={`Rs ${kpis.revenue}`} accent="olive" />
        <StatTile label="Today" value={kpis.todayBookings} accent="arylide" />
        <StatTile label="Active Now" value={kpis.activeNow} accent="vanilla" />
        <StatTile label="Cancellations" value={kpis.cancellations} accent="moss" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Bookings per day" subtitle="Non-cancelled reservations">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={perDay}>
                <CartesianGrid stroke="#254E06" strokeOpacity={0.15} />
                <XAxis dataKey="date" stroke="#254E06" fontSize={11} />
                <YAxis stroke="#254E06" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FBF6DF',
                    border: '2px solid #254E06',
                    borderRadius: '4px',
                  }}
                />
                <Line type="monotone" dataKey="count" stroke="#254E06" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Revenue by lot" subtitle="Total rupees collected">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueByLot} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid stroke="#254E06" strokeOpacity={0.15} horizontal={false} />
                <XAxis type="number" stroke="#254E06" fontSize={12} />
                <YAxis type="category" dataKey="lot" stroke="#254E06" fontSize={11} width={130} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FBF6DF',
                    border: '2px solid #254E06',
                    borderRadius: '4px',
                  }}
                />
                <Bar dataKey="revenue" fill="#EAC800" stroke="#254E06" strokeWidth={1.5} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <ChartCard title="Top searched zones" subtitle="Captured from public search & slot-view events">
        {topZones.length === 0 ? (
          <p className="text-sm text-moss/75">No search logs recorded yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {topZones.map((z) => (
              <div
                key={z.zone}
                className="rounded-sm border-2 border-moss bg-paper p-3"
              >
                <p className="text-xs font-semibold text-moss">{z.zone}</p>
                <p className="mt-1 font-mono text-2xl font-medium text-olive">{z.count}</p>
              </div>
            ))}
          </div>
        )}
      </ChartCard>
    </div>
  );
}

