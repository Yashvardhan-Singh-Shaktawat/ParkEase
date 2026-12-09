import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../../lib/api';

const ROW_LETTERS = ['A', 'B', 'C', 'D'];

export default function Slots() {
  const [facilities, setFacilities] = useState([]);
  const [facilitySlug, setFacilitySlug] = useState('');
  const [levelCode, setLevelCode] = useState('B1');
  const [states, setStates] = useState([]);

  useEffect(() => {
    apiFetch('/facilities').then((list) => {
      setFacilities(list || []);
      if (list?.length) {
        setFacilitySlug(list[0].slug);
        setLevelCode(list[0].levels?.[0]?.code || 'B1');
      }
    });
  }, []);

  const activeLot = useMemo(
    () => facilities.find((f) => f.slug === facilitySlug),
    [facilities, facilitySlug]
  );

  const loadStates = useCallback(async () => {
    if (!activeLot) return;
    const res = await apiFetch(
      `/admin/slot-states?facilityId=${activeLot._id || activeLot.slug}&level=${levelCode}`
    );
    setStates(res || []);
  }, [activeLot, levelCode]);

  useEffect(() => {
    loadStates().catch(console.error);
  }, [loadStates]);

  const stateMap = useMemo(() => {
    const m = {};
    states.forEach((s) => {
      m[s.slotId] = s.state;
    });
    return m;
  }, [states]);

  const cycleState = async (slotId) => {
    if (!activeLot) return;
    const current = stateMap[slotId] || 'available';
    const next =
      current === 'available'
        ? 'maintenance'
        : current === 'maintenance'
          ? 'blocked'
          : 'available';

    await apiFetch('/admin/slot-states', {
      method: 'POST',
      body: JSON.stringify({
        facilityId: activeLot._id || activeLot.slug,
        facilitySlug: activeLot.slug,
        level: levelCode,
        slotId,
        state: next,
        reason: next === 'available' ? '' : `Admin marked ${next}`,
      }),
    });
    loadStates();
  };

  const levelObj = activeLot?.levels?.find((l) => l.code === levelCode) || { rows: 4, cols: 6 };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-olive">
          Bay Maintenance & Blocking
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-moss">Slot Control</h1>
        <p className="mt-1 text-sm text-moss/80">
          Click any bay to cycle: Available → Maintenance → Blocked → Available.
        </p>
      </div>

      <div className="flex flex-wrap gap-4 rounded-sm border-2 border-moss bg-paper p-4">
        <label className="block">
          <span className="font-mono text-xs uppercase text-moss">Facility</span>
          <select
            value={facilitySlug}
            onChange={(e) => {
              const lot = facilities.find((f) => f.slug === e.target.value);
              setFacilitySlug(e.target.value);
              if (lot?.levels?.length) setLevelCode(lot.levels[0].code);
            }}
            className="mt-1 block rounded-sm border-2 border-moss bg-vanilla px-3 py-2 text-sm font-semibold text-moss"
          >
            {facilities.map((f) => (
              <option key={f.slug} value={f.slug}>
                {f.name} ({f.city})
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="font-mono text-xs uppercase text-moss">Level</span>
          <select
            value={levelCode}
            onChange={(e) => setLevelCode(e.target.value)}
            className="mt-1 block rounded-sm border-2 border-moss bg-vanilla px-3 py-2 text-sm font-semibold text-moss"
          >
            {(activeLot?.levels || []).map((l) => (
              <option key={l.code} value={l.code}>
                {l.name} ({l.code})
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="rounded-sm border-2 border-moss bg-paper p-5 shadow-hard-sm">
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
          {Array.from({ length: levelObj.rows || 4 }, (_, r) =>
            Array.from({ length: levelObj.cols || 6 }, (_, c) => {
              const slotId = `${levelCode}-${ROW_LETTERS[r]}${c + 1}`;
              const st = stateMap[slotId] || 'available';
              const tone =
                st === 'available'
                  ? 'bg-olive text-vanilla'
                  : st === 'maintenance'
                    ? 'bg-jonquil text-ink'
                    : 'bg-clay text-vanilla';
              return (
                <button
                  key={slotId}
                  type="button"
                  onClick={() => cycleState(slotId)}
                  className={`rounded-sm border-2 border-moss p-3 text-left font-mono text-xs ${tone}`}
                >
                  <p className="font-semibold">{slotId}</p>
                  <p className="mt-1 uppercase opacity-90">{st}</p>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

