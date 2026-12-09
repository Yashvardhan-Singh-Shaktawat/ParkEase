import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SlidersHorizontal } from '@phosphor-icons/react';
import { useParking } from '../context/ParkingContext';
import { useDebounce } from '../hooks/useDebounce';
import { getLotOccupancyAtHour } from '../data/seedOccupancy';
import { FilterRail } from '../components/parking/FilterRail';
import { LotCard } from '../components/parking/LotCard';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Reveal } from '../components/ui/Reveal';

function isCurrentlyOpen(openHours) {
  if (!openHours) return true;
  if (openHours.is24x7) return true;
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return hhmm >= openHours.open && hhmm <= openHours.close;
}

export default function Search() {
  const { facilities, loadingFacilities, apiError, filters, updateFilters, resetFilters, logSearchEvent } = useParking();
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentHour = new Date().getHours();

  const cities = useMemo(
    () => Array.from(new Set(facilities.map((f) => f.city))),
    [facilities]
  );

  const zones = useMemo(
    () =>
      Array.from(
        new Set(
          facilities
            .filter((f) => filters.city === 'All' || f.city === filters.city)
            .map((f) => f.zone)
        )
      ),
    [facilities, filters.city]
  );

  const results = useMemo(() => {
    const list = facilities.filter((lot) => {
      if (filters.city !== 'All' && lot.city !== filters.city) return false;
      if (filters.zone !== 'All' && lot.zone !== filters.zone) return false;
      if (
        filters.vehicleType &&
        filters.vehicleType !== 'all' &&
        !(lot.vehicleTypes || []).includes(filters.vehicleType)
      ) {
        return false;
      }
      if (lot.ratePerHour > filters.maxRate) return false;
      if (filters.is24x7 && !lot.openHours?.is24x7) return false;
      if (filters.openNow && !isCurrentlyOpen(lot.openHours)) return false;
      if (filters.amenities?.length > 0) {
        const hasAll = filters.amenities.every((a) => (lot.facilities || []).includes(a));
        if (!hasAll) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (filters.sortBy === 'cheapest') {
      sorted.sort((a, b) => a.ratePerHour - b.ratePerHour);
    } else if (filters.sortBy === 'most_available') {
      sorted.sort((a, b) => {
        const freeA = a.totalSlots * (1 - getLotOccupancyAtHour(a, currentHour));
        const freeB = b.totalSlots * (1 - getLotOccupancyAtHour(b, currentHour));
        return freeB - freeA;
      });
    } else {
      sorted.sort((a, b) => (a.distanceKm || 5) - (b.distanceKm || 5));
    }
    return sorted;
  }, [facilities, filters, currentHour]);

  const debouncedFilters = useDebounce(filters, 600);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    logSearchEvent(debouncedFilters, results.length, 'search');
  }, [debouncedFilters]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="paper-grain min-h-screen bg-paper py-10">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-moss pb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-olive">
              Facility Directory
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-moss sm:text-4xl">
              Find a parking facility
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden"
            >
              <SlidersHorizontal size={16} weight="bold" />
              Filters
            </Button>

            <label className="flex items-center gap-2 rounded-sm border-2 border-moss bg-vanilla px-3 py-1.5 text-sm font-semibold text-moss">
              <span className="font-mono text-xs uppercase">Sort</span>
              <select
                aria-label="Sort results"
                value={filters.sortBy}
                onChange={(e) => updateFilters({ sortBy: e.target.value })}
                className="bg-transparent font-semibold text-moss focus:outline-none"
              >
                <option value="nearest">Nearest</option>
                <option value="cheapest">Cheapest</option>
                <option value="most_available">Most Available</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[290px_1fr]">
          <div className="hidden lg:block">
            <FilterRail
              filters={filters}
              cities={cities}
              zones={zones}
              onUpdate={updateFilters}
              onReset={resetFilters}
            />
          </div>

          <div>
            <p className="mb-4 font-mono text-xs uppercase tracking-wider text-moss/80">
              Showing {results.length} {results.length === 1 ? 'facility' : 'facilities'}
              {filters.city !== 'All' ? ` in ${filters.city}` : ''}
              {filters.zone !== 'All' ? ` · ${filters.zone}` : ''}
            </p>

            {loadingFacilities ? (
              <p className="font-mono text-sm text-moss">Loading parking facilities...</p>
            ) : apiError ? (
              <EmptyState
                title="Unable to load parking facilities"
                description={`API error: ${apiError}. Ensure MONGO_URI is set in Vercel Environment Variables and MongoDB Atlas Network Access allows 0.0.0.0/0.`}
                actionLabel="Retry"
                onAction={() => window.location.reload()}
              />
            ) : results.length === 0 ? (
              <EmptyState
                actionLabel="Reset all filters"
                onAction={resetFilters}
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {results.map((lot, idx) => (
                  <Reveal key={lot.slug} delay={(idx % 4) * 0.05}>
                    <LotCard lot={lot} hour={currentHour} />
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        title="Filter Facilities"
        description="Narrow down lots by vehicle, rate, hours, and amenities."
      >
        <div className="max-h-[70vh] overflow-y-auto pr-1">
          <FilterRail
            filters={filters}
            cities={cities}
            zones={zones}
            onUpdate={updateFilters}
            onReset={resetFilters}
          />
        </div>
      </Modal>
    </div>
  );
}

