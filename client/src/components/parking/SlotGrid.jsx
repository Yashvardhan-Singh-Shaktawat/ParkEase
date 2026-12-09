import React from 'react';
import { ArrowRight, ArrowLeft } from '@phosphor-icons/react';
import { SlotCell } from './SlotCell';

const ROW_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function SlotGrid({
  level,
  slotStatesMap,
  selectedSlotId,
  onSelectSlot,
}) {
  const rows = level?.rows || 4;
  const cols = level?.cols || 6;
  const accessibleSet = new Set(level?.accessibleSlots || []);
  const evSet = new Set(level?.evSlots || []);

  const buildRow = (rIdx) => {
    const letter = ROW_LETTERS[rIdx] || `R${rIdx + 1}`;
    return Array.from({ length: cols }, (_, cIdx) => {
      const shortId = `${letter}${cIdx + 1}`;
      const id = `${level.code}-${shortId}`;
      return {
        id,
        shortId,
        index: rIdx * cols + cIdx,
        accessible: accessibleSet.has(id),
        ev: evSet.has(id),
      };
    });
  };

  const rowGroups = Array.from({ length: rows }, (_, rIdx) => ({
    letter: ROW_LETTERS[rIdx],
    slots: buildRow(rIdx),
  }));

  return (
    <div className="overflow-x-auto rounded-sm border-2 border-moss bg-paper p-5 shadow-hard-sm">
      <div className="min-w-[460px] space-y-4">
        <div className="flex items-center justify-between border-b-2 border-moss/25 pb-2 font-mono text-xs uppercase tracking-wider text-moss">
          <span className="inline-flex items-center gap-1.5 rounded-pill border border-moss bg-jonquil px-2.5 py-0.5 text-ink">
            <ArrowRight size={13} weight="bold" /> Entry Gate
          </span>
          <span>Level {level.name} ({level.code})</span>
          <span className="inline-flex items-center gap-1.5 rounded-pill border border-moss bg-vanilla px-2.5 py-0.5 text-moss">
            Exit Gate <ArrowLeft size={13} weight="bold" />
          </span>
        </div>

        {rowGroups.map((row, idx) => (
          <React.Fragment key={row.letter}>
            <div className="flex items-center gap-3">
              <span className="w-6 font-mono text-xs font-semibold text-moss/70">
                {row.letter}
              </span>
              <div className="grid flex-1 grid-cols-6 gap-2.5">
                {row.slots.map((slot) => {
                  const baseState = slotStatesMap[slot.id] || 'available';
                  const state = selectedSlotId === slot.id ? 'selected' : baseState;
                  return (
                    <SlotCell
                      key={slot.id}
                      slot={slot}
                      state={state}
                      onSelect={onSelectSlot}
                    />
                  );
                })}
              </div>
            </div>

            {idx % 2 === 1 && idx < rowGroups.length - 1 && (
              <div className="my-2 flex items-center justify-between rounded-sm border border-dashed border-moss/50 bg-vanilla/60 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-moss/70">
                <span>Driving Lane →</span>
                <span>Two-Way Bay Access</span>
                <span>← Driving Lane</span>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

