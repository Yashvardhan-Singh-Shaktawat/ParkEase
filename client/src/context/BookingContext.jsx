import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { apiFetch } from '../lib/api';
import { getClientId, loadJSON, saveJSON } from '../lib/storage';
import { syncEvent } from '../hooks/useSync';
import { useAuth } from './AuthContext';

const BookingContext = createContext(null);

const BOOKINGS_KEY = 'parkease:bookings';
const DRAFT_KEY = 'parkease:draft';

function generateBookingId() {
  const datePart = format(new Date(), 'yyMMdd');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PE-${datePart}-${suffix}`;
}

export function BookingProvider({ children }) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState(() => loadJSON(BOOKINGS_KEY, []));
  const [draft, setDraft] = useState(() => loadJSON(DRAFT_KEY, null));

  useEffect(() => {
    saveJSON(BOOKINGS_KEY, bookings);
  }, [bookings]);

  useEffect(() => {
    saveJSON(DRAFT_KEY, draft);
  }, [draft]);

  const refreshBookings = useCallback(async () => {
    const clientId = getClientId();
    try {
      const remote = await apiFetch(`/bookings?clientId=${encodeURIComponent(clientId)}`);
      if (Array.isArray(remote)) {
        setBookings((local) => {
          const byId = new Map(local.map((b) => [b.bookingId, b]));
          remote.forEach((b) => byId.set(b.bookingId, b));
          return Array.from(byId.values()).sort(
            (a, b) => new Date(b.createdAt || b.start) - new Date(a.createdAt || a.start)
          );
        });
      }
    } catch {
      // Offline-first
    }
  }, []);

  useEffect(() => {
    refreshBookings();
  }, [user?.id, refreshBookings]);

  const createBooking = useCallback(async (payload) => {
    const booking = {
      ...payload,
      bookingId: payload.bookingId || generateBookingId(),
      clientId: getClientId(),
      status: 'upcoming',
      createdAt: new Date().toISOString(),
    };
    setBookings((prev) => [booking, ...prev]);
    await syncEvent('/bookings', booking, 'POST');
    return booking;
  }, []);

  const cancelBooking = useCallback(async (bookingId) => {
    setBookings((prev) =>
      prev.map((b) => (b.bookingId === bookingId ? { ...b, status: 'cancelled' } : b))
    );
    await syncEvent(`/bookings/${encodeURIComponent(bookingId)}/cancel`, {}, 'PATCH');
  }, []);

  const isSlotReserved = useCallback(
    (facilitySlug, level, slotId, start, end) => {
      const s = new Date(start).getTime();
      const e = new Date(end).getTime();
      return bookings.some((b) => {
        if (b.status === 'cancelled') return false;
        if (b.facilitySlug !== facilitySlug || b.level !== level || b.slotId !== slotId) {
          return false;
        }
        const bs = new Date(b.start).getTime();
        const be = new Date(b.end).getTime();
        return s < be && e > bs;
      });
    },
    [bookings]
  );

  return (
    <BookingContext.Provider
      value={{
        bookings,
        draft,
        setDraft,
        createBooking,
        cancelBooking,
        refreshBookings,
        isSlotReserved,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBookings must be used inside BookingProvider');
  return ctx;
}

