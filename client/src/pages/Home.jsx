import React, { useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, MagnifyingGlass } from '@phosphor-icons/react';
import { useParking } from '../context/ParkingContext';
import { getLotOccupancyAtHour } from '../data/seedOccupancy';
import { OccupancyMeter } from '../components/parking/OccupancyMeter';
import { LotCard } from '../components/parking/LotCard';
import { Chip } from '../components/ui/Chip';
import { Button } from '../components/ui/Button';
import { Reveal } from '../components/ui/Reveal';

const STEPS = [
  {
    num: '01',
    title: 'Pick your zone',
    copy: 'Filter by Jaipur neighbourhood, vehicle type, or 24x7 access before you leave home.',
  },
  {
    num: '02',
    title: 'Choose the exact bay',
    copy: 'Inspect Basement 1, Ground, or Level 1 with live occupancy, EV plugs, and accessible bays.',
  },
  {
    num: '03',
    title: 'Lock arrival & grace',
    copy: 'Set your arrival window with a 15, 30, or 60-minute grace buffer and transparent rupee pricing.',
  },
  {
    num: '04',
    title: 'Scan stub at gate',
    copy: 'Download your notched QR pass as a PNG so it works even inside low-signal basements.',
  },
];

export default function Home() {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { facilities, filters, updateFilters, logSearchEvent } = useParking();

  const [heroCity, setHeroCity] = useState(filters.city === 'All' ? 'Jaipur' : filters.city);
  const [heroZone, setHeroZone] = useState('All');
  const [heroVehicle, setHeroVehicle] = useState(filters.vehicleType || 'car');

  const cities = useMemo(
    () => Array.from(new Set(facilities.map((f) => f.city))),
    [facilities]
  );

  const heroZones = useMemo(
    () =>
      Array.from(
        new Set(
          facilities
            .filter((f) => heroCity === 'All' || f.city === heroCity)
            .map((f) => f.zone)
        )
      ),
    [facilities, heroCity]
  );

  const activeCity = filters.city === 'All' ? 'Jaipur' : filters.city;
  const bandZones = useMemo(
    () =>
      Array.from(
        new Set(facilities.filter((f) => f.city === activeCity).map((f) => f.zone))
      ),
    [facilities, activeCity]
  );

  const filteredLots = useMemo(() => {
    return facilities.filter((f) => {
      if (f.city !== activeCity) return false;
      if (filters.zone !== 'All' && f.zone !== filters.zone) return false;
      return true;
    });
  }, [facilities, activeCity, filters.zone]);

  const currentHour = new Date().getHours();

  const swatchLots = useMemo(() => {
    const jaipurLots = facilities.filter((f) => f.city === 'Jaipur').slice(0, 3);
    const tones = ['bg-vanilla text-moss', 'bg-arylide text-ink', 'bg-jonquil text-ink'];
    return jaipurLots.map((lot, idx) => ({
      lot,
      tone: tones[idx % tones.length],
      occ: getLotOccupancyAtHour(lot, currentHour),
    }));
  }, [facilities, currentHour]);

  const highlights = useMemo(() => {
    const cheapestHr = [...facilities].sort((a, b) => a.ratePerHour - b.ratePerHour)[0];
    const cheapestDay = [...facilities].sort((a, b) => a.dailyCap - b.dailyCap)[0];
    const open24x7Count = facilities.filter((f) => f.openHours?.is24x7).length;
    return { cheapestHr, cheapestDay, open24x7Count };
  }, [facilities]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const next = {
      ...filters,
      city: heroCity,
      zone: heroZone,
      vehicleType: heroVehicle,
    };
    updateFilters(next);
    logSearchEvent(next, facilities.length, 'search');
    navigate('/search');
  };

  return (
    <div>
      {/* 1. Full-bleed Hero */}
      <section className="relative min-h-[calc(100vh-64px)] w-full overflow-hidden bg-moss">
        <motion.img
          src="/hero.jpg"
          alt="Golden-hour urban parking plaza"
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ scale: 1 }}
          animate={shouldReduceMotion ? { scale: 1 } : { scale: 1.06 }}
          transition={{ duration: 20, ease: 'linear', repeat: Infinity, repeatType: 'reverse' }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-moss/85 via-moss/60 to-transparent" />

        <div className="relative z-10 mx-auto grid max-w-7xl items-end gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.35fr_0.95fr] lg:py-24">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-arylide sm:text-sm">
              Jaipur · Delhi · Pune · Bengaluru
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.8rem,7vw,4.8rem)] font-extrabold leading-[1.02] tracking-tight text-vanilla">
              Park before you{' '}
              <span className="inline-block bg-jonquil px-2.5 text-ink">arrive.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base text-vanilla/90 sm:text-lg">
              Pick a lot, pick your exact slot, pay for the hours you need.
            </p>

            {/* 3-field joined search bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-8 grid max-w-2xl grid-cols-1 overflow-hidden rounded-sm border-2 border-moss bg-paper shadow-hard sm:grid-cols-[1fr_1fr_0.9fr_auto]"
            >
              <label className="flex flex-col border-b-2 border-moss px-3.5 py-2.5 sm:border-b-0 sm:border-r-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-moss/75">
                  City
                </span>
                <select
                  aria-label="Select city"
                  value={heroCity}
                  onChange={(e) => {
                    setHeroCity(e.target.value);
                    setHeroZone('All');
                  }}
                  className="mt-0.5 bg-transparent text-sm font-semibold text-moss focus:outline-none"
                >
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col border-b-2 border-moss px-3.5 py-2.5 sm:border-b-0 sm:border-r-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-moss/75">
                  Zone
                </span>
                <select
                  aria-label="Select zone"
                  value={heroZone}
                  onChange={(e) => setHeroZone(e.target.value)}
                  className="mt-0.5 bg-transparent text-sm font-semibold text-moss focus:outline-none"
                >
                  <option value="All">All Zones</option>
                  {heroZones.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col border-b-2 border-moss px-3.5 py-2.5 sm:border-b-0 sm:border-r-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-moss/75">
                  Vehicle
                </span>
                <select
                  aria-label="Select vehicle type"
                  value={heroVehicle}
                  onChange={(e) => setHeroVehicle(e.target.value)}
                  className="mt-0.5 bg-transparent text-sm font-semibold text-moss focus:outline-none"
                >
                  <option value="car">Car</option>
                  <option value="bike">Bike</option>
                  <option value="suv">SUV</option>
                  <option value="ev">EV</option>
                </select>
              </label>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 bg-jonquil px-6 py-3.5 text-sm font-bold text-ink transition-colors hover:bg-arylide"
              >
                <MagnifyingGlass size={18} weight="bold" />
                Find parking
              </button>
            </form>
          </div>

          {/* 3 stacked swatch-style LiveLotCards */}
          <div className="flex flex-col gap-3">
            {swatchLots.map(({ lot, tone, occ }) => (
              <Link
                key={lot.slug}
                to={`/facility/${lot.slug}`}
                className={`block rounded-none border-2 border-moss p-4 shadow-hard transition-transform hover:-translate-x-1 ${tone}`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-widest opacity-80">
                      {lot.zone}
                    </p>
                    <p className="font-display text-lg font-bold">{lot.name}</p>
                  </div>
                  <p className="font-mono text-base font-medium">Rs {lot.ratePerHour}/hr</p>
                </div>
                <OccupancyMeter ratio={occ} className="mt-3" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Rate Highlights Strip (Jonquil band) */}
      <section className="rounded-none border-y-2 border-moss bg-jonquil text-ink">
        <Reveal>
          <div className="mx-auto grid max-w-7xl divide-y-2 divide-moss px-4 sm:px-6 md:grid-cols-3 md:divide-x-2 md:divide-y-0">
            <div className="py-6 md:pr-6">
              <p className="font-mono text-xs uppercase tracking-widest text-ink/80">
                Cheapest per hour
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold">
                Rs {highlights.cheapestHr?.ratePerHour}/hr
              </p>
              <p className="mt-1 text-sm font-medium">{highlights.cheapestHr?.name}</p>
            </div>

            <div className="py-6 md:px-6">
              <p className="font-mono text-xs uppercase tracking-widest text-ink/80">
                Lowest daily cap
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold">
                Rs {highlights.cheapestDay?.dailyCap}/day
              </p>
              <p className="mt-1 text-sm font-medium">{highlights.cheapestDay?.name}</p>
            </div>

            <div className="py-6 md:pl-6">
              <p className="font-mono text-xs uppercase tracking-widest text-ink/80">
                Open 24x7 lots
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold">
                {highlights.open24x7Count} Facilities
              </p>
              <p className="mt-1 text-sm font-medium">Overnight & early morning entry</p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 3. Zone Chips + Horizontal Lot Cards (Vanilla band with paper grain) */}
      <section className="paper-grain rounded-none border-b-2 border-moss bg-vanilla py-14">
        <Reveal className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-olive">
                Live Directory
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-moss sm:text-4xl">
                Parking across {activeCity}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {cities.map((c) => (
                <Chip
                  key={c}
                  active={activeCity === c}
                  onClick={() => updateFilters({ city: c, zone: 'All' })}
                >
                  {c}
                </Chip>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Chip
              active={filters.zone === 'All'}
              onClick={() => updateFilters({ zone: 'All' })}
            >
              All Zones
            </Chip>
            {bandZones.map((z) => (
              <Chip
                key={z}
                active={filters.zone === z}
                onClick={() => updateFilters({ zone: z })}
              >
                {z}
              </Chip>
            ))}
          </div>

          <div className="mt-8 flex gap-5 overflow-x-auto pb-4">
            {filteredLots.map((lot) => (
              <div key={lot.slug} className="w-[310px] shrink-0 sm:w-[340px]">
                <LotCard lot={lot} hour={currentHour} />
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-end">
            <Link to="/search">
              <Button variant="secondary">
                Explore all {facilities.length} facilities <ArrowRight size={16} weight="bold" />
              </Button>
            </Link>
          </div>
        </Reveal>
      </section>

      {/* 4. How It Works (4-step horizontal timeline with oversized DM Mono numerals) */}
      <section className="rounded-none bg-arylide py-16 text-ink">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-widest text-ink/80">
              Four-Step Flow
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
              From street search to basement bay
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {STEPS.map((step, idx) => (
              <Reveal
                key={step.num}
                delay={idx * 0.08}
                className="relative border-t-4 border-moss pt-5"
              >
                <span className="font-mono text-4xl font-medium leading-none text-ink">
                  {step.num}
                </span>
                <h3 className="mt-4 font-display text-xl font-bold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/85">{step.copy}</p>
                {idx < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="hidden font-mono text-xs uppercase tracking-widest text-ink/60 md:mt-4 md:inline-block"
                  >
                    Next →
                  </span>
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

