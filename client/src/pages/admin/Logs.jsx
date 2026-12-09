import React, { useCallback, useEffect, useState } from 'react';
import { format } from 'date-fns';
import { apiFetch } from '../../lib/api';
import { DataTable } from '../../components/ui/DataTable';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

export default function Logs() {
  const [items, setItems] = useState([]);
  const [insights, setInsights] = useState(null);
  const [zone, setZone] = useState('All');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const load = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page), limit: '20', zone });
    const [logsRes, insRes] = await Promise.all([
      apiFetch(`/admin/search-logs?${params.toString()}`),
      apiFetch('/admin/insights'),
    ]);
    setItems(logsRes.items || []);
    setPages(logsRes.pages || 1);
    setInsights(insRes);
  }, [page, zone]);

  useEffect(() => {
    load().catch(console.error);
  }, [load]);

  const columns = [
    {
      key: 'createdAt',
      label: 'Time',
      render: (r) => (
        <span className="font-mono text-xs">
          {format(new Date(r.createdAt), 'dd MMM, HH:mm:ss')}
        </span>
      ),
    },
    {
      key: 'eventType',
      label: 'Event',
      render: (r) => (
        <Badge tone={r.eventType === 'slot_view' ? 'jonquil' : 'neutral'}>
          {r.eventType || 'search'}
        </Badge>
      ),
    },
    {
      key: 'city',
      label: 'City / Zone',
      render: (r) => (
        <span className="text-xs font-semibold">
          {r.city} · {r.zone}
        </span>
      ),
    },
    {
      key: 'vehicleType',
      label: 'Vehicle',
      render: (r) => <span className="font-mono text-xs uppercase">{r.vehicleType}</span>,
    },
    {
      key: 'resultCount',
      label: 'Results',
      render: (r) => <span className="font-mono text-xs">{r.resultCount}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-olive">
          Frontend Activity Stream
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-moss">
          Search & Activity Logs
        </h1>
      </div>

      {insights && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-sm border-2 border-moss bg-paper p-4">
            <p className="font-mono text-xs uppercase text-moss/75">Top Zones Logged</p>
            <div className="mt-2 space-y-1 text-sm">
              {(insights.zoneCounts || []).slice(0, 4).map((z) => (
                <div key={z._id} className="flex justify-between font-mono text-xs">
                  <span>{z._id}</span>
                  <span>{z.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-sm border-2 border-moss bg-paper p-4">
            <p className="font-mono text-xs uppercase text-moss/75">Bookings by Vehicle</p>
            <div className="mt-2 space-y-1 text-sm">
              {(insights.vehicleCounts || []).map((v) => (
                <div key={v._id} className="flex justify-between font-mono text-xs uppercase">
                  <span>{v._id}</span>
                  <span>{v.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-sm border-2 border-moss bg-paper p-4">
            <p className="font-mono text-xs uppercase text-moss/75">Bookings by Status</p>
            <div className="mt-2 space-y-1 text-sm">
              {(insights.statusCounts || []).map((s) => (
                <div key={s._id} className="flex justify-between font-mono text-xs uppercase">
                  <span>{s._id}</span>
                  <span>{s.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 rounded-sm border-2 border-moss bg-paper p-4">
        <label className="flex items-center gap-2 text-sm font-semibold text-moss">
          <span className="font-mono text-xs uppercase">Zone</span>
          <select
            value={zone}
            onChange={(e) => {
              setPage(1);
              setZone(e.target.value);
            }}
            className="rounded-sm border-2 border-moss bg-vanilla px-3 py-1.5 text-sm font-semibold text-moss"
          >
            <option value="All">All Zones</option>
            <option value="MI Road">MI Road</option>
            <option value="C-Scheme">C-Scheme</option>
            <option value="Malviya Nagar">Malviya Nagar</option>
            <option value="Vaishali Nagar">Vaishali Nagar</option>
            <option value="Mansarovar">Mansarovar</option>
            <option value="Jawahar Circle">Jawahar Circle</option>
            <option value="Amer Road">Amer Road</option>
            <option value="Connaught Place">Connaught Place</option>
            <option value="Indiranagar">Indiranagar</option>
          </select>
        </label>
      </div>

      <DataTable columns={columns} rows={items} keyField="_id" />

      <div className="flex items-center justify-between font-mono text-xs text-moss">
        <span>
          Page {page} of {pages}
        </span>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Prev
          </Button>
          <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}

