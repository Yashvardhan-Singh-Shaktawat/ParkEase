import React, { useEffect, useState } from 'react';
import { Plus, PencilSimple, Trash } from '@phosphor-icons/react';
import { apiFetch } from '../../lib/api';
import { useParking } from '../../context/ParkingContext';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';

const EMPTY_FORM = {
  name: '',
  city: 'Jaipur',
  zone: '',
  address: '',
  profile: 'market',
  ratePerHour: 40,
  dailyCap: 250,
  is24x7: false,
  open: '06:00',
  close: '23:00',
  facilitiesText: 'CCTV, Covered, Accessible',
  totalSlots: 72,
};

export default function Facilities() {
  const { refreshFacilities } = useParking();
  const [items, setItems] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = async () => {
    const res = await apiFetch('/facilities');
    setItems(res || []);
  };

  useEffect(() => {
    load().catch(console.error);
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (lot) => {
    setEditingId(lot._id || lot.slug);
    setForm({
      name: lot.name,
      city: lot.city,
      zone: lot.zone,
      address: lot.address || '',
      profile: lot.profile || 'market',
      ratePerHour: lot.ratePerHour,
      dailyCap: lot.dailyCap,
      is24x7: Boolean(lot.openHours?.is24x7),
      open: lot.openHours?.open || '06:00',
      close: lot.openHours?.close || '23:00',
      facilitiesText: (lot.facilities || []).join(', '),
      totalSlots: lot.totalSlots || 72,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      city: form.city,
      zone: form.zone,
      address: form.address,
      profile: form.profile,
      ratePerHour: Number(form.ratePerHour),
      dailyCap: Number(form.dailyCap),
      openHours: {
        open: form.open,
        close: form.close,
        is24x7: Boolean(form.is24x7),
      },
      vehicleTypes: ['bike', 'car', 'suv', 'ev'],
      facilities: form.facilitiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      levels: [
        { name: 'Basement 1', code: 'B1', rows: 4, cols: 6, accessibleSlots: ['B1-A1'], evSlots: ['B1-D6'] },
        { name: 'Ground', code: 'G', rows: 4, cols: 6, accessibleSlots: ['G-A1'], evSlots: [] },
        { name: 'Level 1', code: 'L1', rows: 4, cols: 6, accessibleSlots: ['L1-A1'], evSlots: [] },
      ],
      totalSlots: Number(form.totalSlots),
    };

    if (editingId) {
      await apiFetch(`/admin/facilities/${editingId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } else {
      await apiFetch('/admin/facilities', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }

    setModalOpen(false);
    await load();
    refreshFacilities();
  };

  const handleDelete = async (id) => {
    await apiFetch(`/admin/facilities/${id}`, { method: 'DELETE' });
    await load();
    refreshFacilities();
  };

  const columns = [
    {
      key: 'name',
      label: 'Facility',
      render: (r) => (
        <div>
          <p className="font-semibold">{r.name}</p>
          <p className="font-mono text-xs text-moss/75">
            {r.city} · {r.zone}
          </p>
        </div>
      ),
    },
    {
      key: 'ratePerHour',
      label: 'Rate / Cap',
      render: (r) => (
        <span className="font-mono text-xs">
          Rs {r.ratePerHour}/hr · Cap Rs {r.dailyCap}
        </span>
      ),
    },
    {
      key: 'openHours',
      label: 'Hours',
      render: (r) => (
        <span className="font-mono text-xs">
          {r.openHours?.is24x7 ? '24x7' : `${r.openHours?.open}-${r.openHours?.close}`}
        </span>
      ),
    },
    {
      key: 'totalSlots',
      label: 'Capacity',
      render: (r) => <span className="font-mono">{r.totalSlots} bays</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => openEdit(r)}>
            <PencilSimple size={14} weight="bold" />
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(r._id || r.slug)}>
            <Trash size={14} weight="bold" />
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
            Lot Management
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-moss">Facilities</h1>
        </div>
        <Button variant="primary" size="sm" onClick={openCreate}>
          <Plus size={16} weight="bold" /> Add Facility
        </Button>
      </div>

      <DataTable columns={columns} rows={items} keyField="slug" />

      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingId ? 'Edit Facility' : 'New Facility'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="font-mono text-xs uppercase text-moss">Name</span>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2 text-sm text-moss"
              />
            </label>
            <label className="block">
              <span className="font-mono text-xs uppercase text-moss">City</span>
              <input
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2 text-sm text-moss"
              />
            </label>
            <label className="block">
              <span className="font-mono text-xs uppercase text-moss">Zone</span>
              <input
                required
                value={form.zone}
                onChange={(e) => setForm({ ...form, zone: e.target.value })}
                className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2 text-sm text-moss"
              />
            </label>
            <label className="block">
              <span className="font-mono text-xs uppercase text-moss">Rate / hr (Rs)</span>
              <input
                type="number"
                required
                value={form.ratePerHour}
                onChange={(e) => setForm({ ...form, ratePerHour: e.target.value })}
                className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2 text-sm text-moss"
              />
            </label>
            <label className="block">
              <span className="font-mono text-xs uppercase text-moss">Daily Cap (Rs)</span>
              <input
                type="number"
                required
                value={form.dailyCap}
                onChange={(e) => setForm({ ...form, dailyCap: e.target.value })}
                className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2 text-sm text-moss"
              />
            </label>
          </div>

          <label className="block">
            <span className="font-mono text-xs uppercase text-moss">
              Amenities (comma-separated)
            </span>
            <input
              value={form.facilitiesText}
              onChange={(e) => setForm({ ...form, facilitiesText: e.target.value })}
              className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2 text-sm text-moss"
            />
          </label>

          <label className="flex items-center gap-2 text-sm font-semibold text-moss">
            <input
              type="checkbox"
              checked={form.is24x7}
              onChange={(e) => setForm({ ...form, is24x7: e.target.checked })}
            />
            Open 24x7
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Facility
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

