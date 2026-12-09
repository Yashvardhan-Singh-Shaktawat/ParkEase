import React, { useCallback, useEffect, useState } from 'react';
import { format } from 'date-fns';
import { DownloadSimple, Ticket } from '@phosphor-icons/react';
import { apiFetch } from '../../lib/api';
import { DataTable } from '../../components/ui/DataTable';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { TicketStub } from '../../components/parking/TicketStub';

export default function Bookings() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const [ticketModal, setTicketModal] = useState(null);

  const loadBookings = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page), limit: '12', status });
    if (q.trim()) params.set('q', q.trim());
    const res = await apiFetch(`/admin/bookings?${params.toString()}`);
    setItems(res.items || []);
    setPages(res.pages || 1);
  }, [page, status, q]);

  useEffect(() => {
    loadBookings().catch(console.error);
  }, [loadBookings]);

  const handleStatusChange = async (id, nextStatus) => {
    await apiFetch(`/admin/bookings/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    loadBookings();
  };

  const handleExportCSV = () => {
    const headers = ['BookingID', 'Facility', 'Level', 'Slot', 'Owner', 'Phone', 'Vehicle', 'Type', 'Hours', 'Total', 'Status'];
    const rows = items.map((b) => [
      b.bookingId,
      `"${b.facilityName}"`,
      b.level,
      b.slotId,
      `"${b.owner?.name || ''}"`,
      b.owner?.phone || '',
      b.vehicle?.number || '',
      b.vehicle?.type || '',
      b.hours,
      b.charge?.total || 0,
      b.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `parkease-bookings-page-${page}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    {
      key: 'bookingId',
      label: 'ID',
      render: (r) => <span className="font-mono font-medium">{r.bookingId}</span>,
    },
    {
      key: 'facilityName',
      label: 'Lot & Bay',
      render: (r) => (
        <div>
          <p className="font-semibold">{r.facilityName}</p>
          <p className="font-mono text-xs text-moss/75">
            {r.level} · {r.slotId}
          </p>
        </div>
      ),
    },
    {
      key: 'owner',
      label: 'Driver',
      render: (r) => (
        <div className="text-xs">
          <p className="font-semibold">{r.owner?.name}</p>
          <p className="font-mono">{r.vehicle?.number}</p>
        </div>
      ),
    },
    {
      key: 'start',
      label: 'Start',
      render: (r) => (
        <span className="text-xs">{format(new Date(r.start), 'dd MMM, HH:mm')}</span>
      ),
    },
    {
      key: 'total',
      label: 'Total',
      render: (r) => <span className="font-mono">Rs {r.charge?.total}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <Badge tone={r.status}>{r.status}</Badge>,
    },
    {
      key: 'actions',
      label: 'Manage',
      render: (r) => (
        <div className="flex items-center gap-2">
          <select
            aria-label={`Change status for ${r.bookingId}`}
            value={r.status}
            onChange={(e) => handleStatusChange(r._id || r.bookingId, e.target.value)}
            className="rounded-sm border border-moss bg-paper px-2 py-1 text-xs font-semibold text-moss"
          >
            <option value="upcoming">upcoming</option>
            <option value="active">active</option>
            <option value="completed">completed</option>
            <option value="cancelled">cancelled</option>
          </select>
          <Button size="sm" variant="outline" onClick={() => setTicketModal(r)}>
            <Ticket size={14} weight="bold" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-olive">
            All Reservations
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-moss">Bookings</h1>
        </div>

        <Button variant="secondary" size="sm" onClick={handleExportCSV}>
          <DownloadSimple size={15} weight="bold" /> Export CSV
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-sm border-2 border-moss bg-paper p-4">
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setPage(1);
            setQ(e.target.value);
          }}
          placeholder="Search by ID, lot, driver, or plate..."
          className="min-w-[220px] flex-1 rounded-sm border-2 border-moss bg-vanilla px-3 py-2 text-sm text-moss"
        />
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="rounded-sm border-2 border-moss bg-vanilla px-3 py-2 text-sm font-semibold text-moss"
        >
          <option value="all">All statuses</option>
          <option value="upcoming">Upcoming</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <DataTable columns={columns} rows={items} keyField="bookingId" />

      <div className="flex items-center justify-between font-mono text-xs text-moss">
        <span>
          Page {page} of {pages}
        </span>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Prev
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={page >= pages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>

      <Modal
        open={Boolean(ticketModal)}
        onOpenChange={(open) => !open && setTicketModal(null)}
        title="Booking Ticket"
        maxWidth="max-w-xl"
      >
        <TicketStub booking={ticketModal} />
      </Modal>
    </div>
  );
}

