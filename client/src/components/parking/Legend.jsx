import React from 'react';
import { Wheelchair, PlugCharging } from '@phosphor-icons/react';

export function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-sm border-2 border-moss bg-vanilla px-4 py-3 text-xs font-medium text-moss">
      <div className="flex items-center gap-2">
        <span className="h-4 w-4 rounded-[2px] border border-moss bg-olive" />
        <span>Available</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="h-4 w-4 rounded-[2px] border border-moss bg-moss hatch" />
        <span>Occupied</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="h-4 w-4 rounded-[2px] border-2 border-dashed border-moss bg-arylide" />
        <span>Reserved</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="h-4 w-4 rounded-[2px] border-2 border-moss bg-jonquil" />
        <span>Selected</span>
      </div>
      <div className="flex items-center gap-2">
        <Wheelchair size={15} weight="bold" />
        <span>Accessible</span>
      </div>
      <div className="flex items-center gap-2">
        <PlugCharging size={15} weight="bold" />
        <span>EV Bay</span>
      </div>
    </div>
  );
}

