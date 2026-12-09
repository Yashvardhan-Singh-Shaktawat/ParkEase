import React from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  MapPin,
  SecurityCamera,
  PlugCharging,
  Wheelchair,
  Umbrella,
  ArrowRight,
} from '@phosphor-icons/react';
import { OccupancyMeter } from './OccupancyMeter';
import { getLotOccupancyAtHour } from '../../data/seedOccupancy';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

const FACILITY_ICONS = {
  CCTV: SecurityCamera,
  'EV Charging': PlugCharging,
  Covered: Umbrella,
  Accessible: Wheelchair,
};

export function LotCard({ lot, hour = new Date().getHours(), compact = false }) {
  const occupancy = getLotOccupancyAtHour(lot, hour);
  const freeSlots = Math.max(2, Math.round(lot.totalSlots * (1 - occupancy)));

  return (
    <article className="flex flex-col justify-between rounded-sm border-2 border-moss bg-vanilla p-5 shadow-hard transition-transform hover:-translate-y-0.5">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-olive">
              {lot.city} · {lot.zone}
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-moss">{lot.name}</h3>
          </div>
          <Badge tone={lot.openHours?.is24x7 ? 'active' : 'arylide'}>
            {lot.openHours?.is24x7 ? '24x7' : `${lot.openHours?.open}-${lot.openHours?.close}`}
          </Badge>
        </div>

        {!compact && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-moss/80">
            <MapPin size={16} weight="bold" className="shrink-0" />
            <span className="truncate">{lot.address}</span>
          </p>
        )}

        <div className="mt-4 grid grid-cols-3 gap-2 border-y-2 border-moss/20 py-3 font-mono">
          <div>
            <span className="block text-[11px] uppercase text-moss/70">Rate</span>
            <span className="text-base font-medium text-moss">Rs {lot.ratePerHour}/hr</span>
          </div>
          <div>
            <span className="block text-[11px] uppercase text-moss/70">Free Slots</span>
            <span className="text-base font-medium text-moss">{freeSlots}</span>
          </div>
          <div>
            <span className="block text-[11px] uppercase text-moss/70">Daily Cap</span>
            <span className="text-base font-medium text-moss">Rs {lot.dailyCap}</span>
          </div>
        </div>

        <OccupancyMeter ratio={occupancy} className="mt-4" />

        {!compact && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {(lot.facilities || []).slice(0, 4).map((f) => {
              const Icon = FACILITY_ICONS[f] || Clock;
              return (
                <span
                  key={f}
                  className="inline-flex items-center gap-1 rounded-pill border border-moss bg-paper px-2.5 py-0.5 text-xs font-medium text-moss"
                >
                  <Icon size={13} weight="bold" />
                  {f}
                </span>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 pt-1">
        <span className="font-mono text-xs text-moss/80">
          {lot.distanceKm ? `${lot.distanceKm} km away` : `${lot.levels?.length || 3} levels`}
        </span>
        <Link to={`/facility/${lot.slug}`}>
          <Button size="sm" variant="primary">
            View map <ArrowRight size={15} weight="bold" />
          </Button>
        </Link>
      </div>
    </article>
  );
}

