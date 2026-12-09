import { buildOccupancy } from '../data/seedOccupancy';

export function peakWindows(series) {
  const out = [];
  let start = null;
  series.forEach((v, h) => {
    if (v >= 0.75 && start === null) start = h;
    if ((v < 0.75 || h === 23) && start !== null) {
      out.push([start, v < 0.75 ? h - 1 : h]);
      start = null;
    }
  });
  return out;
}

export function suggestWindows(series, ratePerHour) {
  const picks = [];
  for (let h = 7; h <= 20; h++) {
    const avg = (series[h] + series[h + 1]) / 2;
    if (avg < 0.42) {
      picks.push({
        from: h,
        to: h + 2,
        occupancy: avg,
        saving: Math.round(ratePerHour * 0.25),
      });
    }
  }
  return picks.sort((a, b) => a.occupancy - b.occupancy).slice(0, 3);
}

export function topZones(searchLog, seedCounts) {
  const counts = { ...seedCounts };
  (searchLog || []).forEach((e) => {
    if (e.zone && e.zone !== 'All') {
      counts[e.zone] = (counts[e.zone] || 0) + 1;
    }
  });
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([zone, count]) => ({ zone, count }));
}

export function durationBuckets(bookings, seed) {
  const b = {
    '1h': seed['1h'] || 0,
    '2h': seed['2h'] || 0,
    '3-4h': seed['3-4h'] || 0,
    '5-8h': seed['5-8h'] || 0,
    'Full day': seed['Full day'] || 0,
  };
  (bookings || []).forEach((x) => {
    if (x.status === 'cancelled') return;
    const h = Number(x.hours) || 2;
    const k = h <= 1 ? '1h' : h <= 2 ? '2h' : h <= 4 ? '3-4h' : h <= 8 ? '5-8h' : 'Full day';
    b[k] += 1;
  });
  return Object.entries(b).map(([bucket, count]) => ({ bucket, count }));
}

export function buildHeatmapData(facilities, isWeekend = false) {
  return facilities.slice(0, 8).map((lot) => ({
    lotName: lot.name,
    slug: lot.slug,
    zone: lot.zone,
    hours: buildOccupancy(lot, isWeekend),
  }));
}

