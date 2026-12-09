import React from 'react';
import { Car, Wheelchair, PlugCharging, Wrench } from '@phosphor-icons/react';

const STATE_STYLES = {
  available: 'bg-olive text-vanilla border-2 border-moss hover:bg-moss',
  occupied: 'bg-moss text-vanilla border-2 border-moss hatch cursor-not-allowed opacity-90',
  reserved: 'bg-arylide text-ink border-2 border-dashed border-moss cursor-not-allowed',
  selected: 'bg-jonquil text-ink border-2 border-moss outline outline-[3px] outline-moss shadow-hard-sm',
  maintenance: 'bg-paper text-moss border-2 border-moss hatch-moss cursor-not-allowed',
  blocked: 'bg-paper text-moss border-2 border-moss hatch-moss cursor-not-allowed',
};

export function SlotCell({ slot, state, onSelect }) {
  const isDisabled = state === 'occupied' || state === 'reserved' || state === 'maintenance' || state === 'blocked';

  return (
    <button
      type="button"
      aria-label={`Slot ${slot.id}, ${state}${slot.accessible ? ', accessible' : ''}${slot.ev ? ', EV charging' : ''}`}
      disabled={isDisabled}
      onClick={() => onSelect(slot)}
      className={`relative flex h-20 w-14 flex-col items-center justify-between rounded-sm p-1.5 font-mono text-xs transition-transform ${
        !isDisabled ? 'hover:-translate-y-0.5' : ''
      } ${STATE_STYLES[state] || STATE_STYLES.available}`}
    >
      <span className="self-start text-[11px] font-medium leading-none">{slot.shortId}</span>

      <div className="flex items-center justify-center">
        {state === 'occupied' && <Car size={18} weight="fill" />}
        {(state === 'maintenance' || state === 'blocked') && <Wrench size={16} weight="bold" />}
        {state === 'reserved' && <span className="text-[10px] font-semibold uppercase">RSV</span>}
        {(state === 'available' || state === 'selected') && (
          <span className="text-[10px] font-medium uppercase opacity-80">
            {state === 'selected' ? 'YOU' : 'OPEN'}
          </span>
        )}
      </div>

      <div className="flex w-full items-center justify-between">
        {slot.accessible ? (
          <Wheelchair size={13} weight="bold" aria-hidden="true" />
        ) : (
          <span />
        )}
        {slot.ev ? <PlugCharging size={13} weight="bold" aria-hidden="true" /> : <span />}
      </div>
    </button>
  );
}

