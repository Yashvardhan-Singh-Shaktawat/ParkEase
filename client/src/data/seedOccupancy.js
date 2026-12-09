function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PROFILES = {
  office: [
    [9, 11, 0.85],
    [17, 19, 0.8],
  ],
  mall: [
    [12, 15, 0.8],
    [18, 21, 0.9],
  ],
  market: [
    [11, 14, 0.7],
    [17, 20, 0.85],
  ],
};

export function buildOccupancy(lot, isWeekend = false) {
  const seed = lot?.seed || 101;
  const profile = lot?.profile || 'market';
  const rand = mulberry32(seed + (isWeekend ? 99 : 0));

  return Array.from({ length: 24 }, (_, h) => {
    let base = 0.15 + rand() * 0.12;
    for (const [from, to, peak] of PROFILES[profile] || PROFILES.market) {
      if (h >= from && h <= to) {
        base = Math.max(base, peak - rand() * 0.1);
      }
    }
    if (isWeekend && profile === 'mall') base = Math.min(base + 0.1, 0.98);
    if (isWeekend && profile === 'office') base *= 0.5;
    return Number(Math.min(base, 0.98).toFixed(2));
  });
}

export function getLotOccupancyAtHour(lot, hour = new Date().getHours(), isWeekend = false) {
  const series = buildOccupancy(lot, isWeekend);
  return series[Math.max(0, Math.min(23, hour))];
}

export function isSlotOccupiedSeeded(lot, levelCode, slotIndex, hour, isWeekend = false) {
  const occupancy = getLotOccupancyAtHour(lot, hour, isWeekend);
  const levelOffset = levelCode.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const rand = mulberry32((lot?.seed || 101) * 31 + levelOffset * 17 + slotIndex * 13 + hour * 7);
  return rand() < occupancy;
}

