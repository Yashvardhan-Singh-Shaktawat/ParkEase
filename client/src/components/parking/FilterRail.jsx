import React from 'react';
import * as ToggleGroup from '@radix-ui/react-toggle-group';
import * as Slider from '@radix-ui/react-slider';
import * as Switch from '@radix-ui/react-switch';
import * as Checkbox from '@radix-ui/react-checkbox';
import { Check, Funnel, ArrowCounterClockwise } from '@phosphor-icons/react';
import { Button } from '../ui/Button';

const VEHICLE_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'bike', label: 'Bike' },
  { value: 'car', label: 'Car' },
  { value: 'suv', label: 'SUV' },
  { value: 'ev', label: 'EV' },
];

const AMENITY_OPTIONS = [
  'CCTV',
  'EV Charging',
  'Covered',
  'Valet',
  'Accessible',
  'Washroom',
];

export function FilterRail({
  filters,
  cities,
  zones,
  onUpdate,
  onReset,
}) {
  const toggleAmenity = (item) => {
    const exists = filters.amenities.includes(item);
    const next = exists
      ? filters.amenities.filter((a) => a !== item)
      : [...filters.amenities, item];
    onUpdate({ amenities: next });
  };

  return (
    <aside className="rounded-sm border-2 border-moss bg-vanilla p-5 shadow-hard-sm">
      <div className="flex items-center justify-between border-b-2 border-moss pb-3">
        <div className="flex items-center gap-2">
          <Funnel size={18} weight="bold" />
          <h2 className="font-display text-lg font-bold text-moss">Filters</h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 font-mono text-xs uppercase text-moss hover:underline"
        >
          <ArrowCounterClockwise size={14} weight="bold" />
          Reset
        </button>
      </div>

      <div className="mt-5 space-y-6">
        {/* City & Zone */}
        <div className="grid grid-cols-1 gap-3">
          <div>
            <label htmlFor="filter-city" className="block font-mono text-xs uppercase tracking-wider text-moss">
              City
            </label>
            <select
              id="filter-city"
              value={filters.city}
              onChange={(e) => onUpdate({ city: e.target.value, zone: 'All' })}
              className="mt-1.5 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2 text-sm font-medium text-moss"
            >
              <option value="All">All Cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-zone" className="block font-mono text-xs uppercase tracking-wider text-moss">
              Zone
            </label>
            <select
              id="filter-zone"
              value={filters.zone}
              onChange={(e) => onUpdate({ zone: e.target.value })}
              className="mt-1.5 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2 text-sm font-medium text-moss"
            >
              <option value="All">All Zones</option>
              {zones.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Vehicle type */}
        <div>
          <span className="block font-mono text-xs uppercase tracking-wider text-moss">
            Vehicle Type
          </span>
          <ToggleGroup.Root
            type="single"
            value={filters.vehicleType || 'all'}
            onValueChange={(val) => val && onUpdate({ vehicleType: val })}
            aria-label="Vehicle type filter"
            className="mt-2 grid grid-cols-3 gap-1.5"
          >
            {VEHICLE_OPTIONS.map((v) => (
              <ToggleGroup.Item
                key={v.value}
                value={v.value}
                className="rounded-sm border-2 border-moss bg-paper px-2.5 py-1.5 text-xs font-semibold text-moss data-[state=on]:bg-jonquil data-[state=on]:text-ink"
              >
                {v.label}
              </ToggleGroup.Item>
            ))}
          </ToggleGroup.Root>
        </div>

        {/* Max hourly rate slider */}
        <div>
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-wider text-moss">
            <span>Max Rate</span>
            <span>Rs {filters.maxRate}/hr</span>
          </div>
          <Slider.Root
            className="relative mt-3 flex h-5 w-full touch-none select-none items-center"
            value={[filters.maxRate]}
            min={20}
            max={80}
            step={5}
            onValueChange={([val]) => onUpdate({ maxRate: val })}
            aria-label="Maximum hourly rate"
          >
            <Slider.Track className="relative h-2 grow rounded-pill border border-moss bg-paper">
              <Slider.Range className="absolute h-full rounded-pill bg-olive" />
            </Slider.Track>
            <Slider.Thumb className="block h-5 w-5 rounded-sm border-2 border-moss bg-jonquil shadow-hard-sm focus:outline-none" />
          </Slider.Root>
        </div>

        {/* Opening hours switches */}
        <div className="space-y-3 border-y-2 border-moss/20 py-4">
          <div className="flex items-center justify-between">
            <label htmlFor="switch-open-now" className="text-sm font-semibold text-moss">
              Open now
            </label>
            <Switch.Root
              id="switch-open-now"
              checked={filters.openNow}
              onCheckedChange={(checked) => onUpdate({ openNow: checked })}
              className="relative h-6 w-11 rounded-pill border-2 border-moss bg-paper data-[state=checked]:bg-olive"
            >
              <Switch.Thumb className="block h-4 w-4 translate-x-0.5 rounded-pill border border-moss bg-jonquil transition-transform data-[state=checked]:translate-x-5" />
            </Switch.Root>
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="switch-24x7" className="text-sm font-semibold text-moss">
              Open 24x7 only
            </label>
            <Switch.Root
              id="switch-24x7"
              checked={filters.is24x7}
              onCheckedChange={(checked) => onUpdate({ is24x7: checked })}
              className="relative h-6 w-11 rounded-pill border-2 border-moss bg-paper data-[state=checked]:bg-olive"
            >
              <Switch.Thumb className="block h-4 w-4 translate-x-0.5 rounded-pill border border-moss bg-jonquil transition-transform data-[state=checked]:translate-x-5" />
            </Switch.Root>
          </div>
        </div>

        {/* Facilities checkboxes */}
        <div>
          <span className="block font-mono text-xs uppercase tracking-wider text-moss">
            Facilities
          </span>
          <div className="mt-2.5 space-y-2.5">
            {AMENITY_OPTIONS.map((item) => {
              const checked = filters.amenities.includes(item);
              return (
                <label
                  key={item}
                  className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-moss"
                >
                  <Checkbox.Root
                    checked={checked}
                    onCheckedChange={() => toggleAmenity(item)}
                    className="flex h-5 w-5 items-center justify-center rounded-sm border-2 border-moss bg-paper data-[state=checked]:bg-jonquil"
                  >
                    <Checkbox.Indicator>
                      <Check size={13} weight="bold" className="text-ink" />
                    </Checkbox.Indicator>
                  </Checkbox.Root>
                  <span>{item}</span>
                </label>
              );
            })}
          </div>
        </div>

        <Button variant="outline" size="sm" onClick={onReset} className="w-full">
          Clear all filters
        </Button>
      </div>
    </aside>
  );
}

