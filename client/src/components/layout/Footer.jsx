import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp } from '@phosphor-icons/react';
import { Reveal } from '../ui/Reveal';

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative overflow-hidden border-t-2 border-moss bg-moss text-vanilla">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-14 pb-8 sm:px-6 md:grid-cols-4">
        {/* Brand column */}
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5">
            <img src="/logo.svg" alt="ParkEase logo" className="h-10 w-10 shrink-0 object-contain" />
            <span className="font-display text-2xl font-extrabold text-jonquil">ParkEase</span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-vanilla/85">
            Smart slot-level parking reservation across Jaipur, Delhi, Pune, and Bengaluru.
            Pick your bay, lock your arrival window, and keep your ticket offline-ready.
          </p>
          <p className="mt-5 font-mono text-xs uppercase tracking-widest text-arylide">
            Jaipur · Delhi · Pune · Bengaluru
          </p>
          <p className="mt-5 text-xs text-vanilla/75">
            © {new Date().getFullYear()} ParkEase Smart Parking Portal
          </p>
        </div>

        {/* Column 2 */}
        <div>
          <p className="font-display text-base font-bold text-vanilla">Explore</p>
          <ul className="mt-4 space-y-2.5 text-sm text-vanilla/85">
            <li>
              <Link to="/" className="hover:text-jonquil">
                Parking Home
              </Link>
            </li>
            <li>
              <Link to="/search" className="hover:text-jonquil">
                Facility Directory
              </Link>
            </li>
            <li>
              <Link to="/reservations" className="hover:text-jonquil">
                My Reservations
              </Link>
            </li>
            <li>
              <Link to="/insights" className="hover:text-jonquil">
                Parking Intelligence
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-jonquil">
                Admin Operations
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3 */}
        <div>
          <p className="font-display text-base font-bold text-vanilla">Jaipur Zones</p>
          <ul className="mt-4 space-y-2.5 text-sm text-vanilla/85">
            <li>MI Road</li>
            <li>C-Scheme</li>
            <li>Malviya Nagar</li>
            <li>Vaishali Nagar</li>
            <li>Mansarovar</li>
            <li>Jawahar Circle</li>
            <li>Amer Road</li>
          </ul>
        </div>

        {/* Column 4 */}
        <div>
          <p className="font-display text-base font-bold text-vanilla">Portal Features</p>
          <ul className="mt-4 space-y-2.5 text-sm text-vanilla/85">
            <li>Interactive Slot Map (B1, G, L1)</li>
            <li>Offline-first MERN Sync</li>
            <li>Rule-based Occupancy Intelligence</li>
            <li>QR Pass PNG Export</li>
            <li>24x7 &amp; EV Bay Filtering</li>
          </ul>
        </div>
      </div>

      {/* Oversized cropped bottom wordmark + Scroll on Top pill */}
      <Reveal y={36} className="relative mx-auto mt-4 max-w-7xl px-4 sm:px-6">
        <div
          aria-hidden="true"
          className="select-none overflow-hidden pt-2 text-center font-display text-[clamp(4.5rem,18vw,13.5rem)] font-extrabold leading-[0.78] tracking-[-0.04em] text-vanilla"
        >
          ParkEase
        </div>

        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          className="absolute bottom-6 right-4 z-10 inline-flex items-center gap-3 rounded-pill border-2 border-moss bg-jonquil py-1.5 pl-4 pr-1.5 font-sans text-xs font-bold text-ink shadow-hard-sm transition-transform hover:-translate-y-0.5 sm:bottom-10 sm:right-8 sm:text-sm"
        >
          <span>Scroll on Top</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-pill bg-moss text-vanilla">
            <ArrowUp size={16} weight="bold" />
          </span>
        </button>
      </Reveal>
    </footer>
  );
}
