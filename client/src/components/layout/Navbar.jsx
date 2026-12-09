import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { List, X, SignOut, User } from '@phosphor-icons/react';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/search', label: 'Find Lots' },
  { to: '/reservations', label: 'Reservations' },
  { to: '/insights', label: 'Insights' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isHome = pathname === '/';

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    navigate('/');
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b-2 border-moss ${
        isHome ? 'bg-paper/95 backdrop-blur-sm' : 'bg-paper'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <img src="/logo.svg" alt="ParkEase logo" className="h-10 w-10 shrink-0 object-contain" />
          <span className="font-display text-xl font-extrabold tracking-tight text-moss">
            ParkEase
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-sm px-3.5 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'border-2 border-moss bg-jonquil text-ink'
                    : 'border-2 border-transparent text-moss hover:bg-vanilla'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {user ? (
            <div className="ml-2 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-sm border-2 border-moss bg-vanilla px-3 py-1.5 font-mono text-xs font-medium text-moss">
                <User size={14} weight="bold" />
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                className="inline-flex items-center gap-1 rounded-sm border-2 border-moss bg-paper px-3 py-1.5 font-mono text-xs font-medium uppercase text-moss hover:bg-arylide"
              >
                <SignOut size={14} weight="bold" />
                Out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="ml-2 rounded-sm border-2 border-moss bg-jonquil px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink hover:bg-arylide"
            >
              Sign in
            </Link>
          )}
        </nav>

        <button
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-sm border-2 border-moss bg-vanilla text-moss md:hidden"
        >
          {open ? <X size={20} weight="bold" /> : <List size={20} weight="bold" />}
        </button>
      </div>

      {open && (
        <div className="border-t-2 border-moss bg-vanilla px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-sm border-2 px-4 py-2.5 text-sm font-semibold ${
                    isActive
                      ? 'border-moss bg-jonquil text-ink'
                      : 'border-moss/30 bg-paper text-moss'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="mt-1 flex items-center justify-center gap-2 rounded-sm border-2 border-moss bg-paper px-4 py-2.5 font-mono text-xs font-medium uppercase text-moss"
              >
                <SignOut size={14} weight="bold" />
                Sign out ({user.name})
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="mt-1 rounded-sm border-2 border-moss bg-jonquil px-4 py-2.5 text-center font-mono text-xs font-semibold uppercase tracking-wider text-ink"
              >
                Sign in / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
