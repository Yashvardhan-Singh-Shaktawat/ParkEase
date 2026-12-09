import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  ChartLineUp,
  Ticket,
  Buildings,
  GridFour,
  ListMagnifyingGlass,
  SignOut,
  ArrowLeft,
} from '@phosphor-icons/react';
import { apiFetch, getAdminToken, setAdminToken } from '../../lib/api';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Overview', icon: ChartLineUp, end: true },
  { to: '/admin/bookings', label: 'Bookings', icon: Ticket },
  { to: '/admin/facilities', label: 'Facilities', icon: Buildings },
  { to: '/admin/slots', label: 'Slot Control', icon: GridFour },
  { to: '/admin/logs', label: 'Search & Logs', icon: ListMagnifyingGlass },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      navigate('/admin/login', { replace: true });
      return;
    }
    apiFetch('/auth/me')
      .then((res) => {
        const account = res.user || res.admin;
        if (account?.role !== 'admin') {
          navigate('/admin/login', { replace: true });
          return;
        }
        setChecking(false);
      })
      .catch(() => {
        setAdminToken(null);
        navigate('/admin/login', { replace: true });
      });
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setAdminToken(null);
    navigate('/admin/login');
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper font-mono text-sm text-moss">
        Verifying admin session...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-vanilla md:grid md:grid-cols-[240px_1fr]">
      <aside className="flex flex-col justify-between border-b-2 border-moss bg-moss p-5 text-vanilla md:border-b-0 md:border-r-2">
        <div>
          <div className="border-b border-vanilla/20 pb-4">
            <p className="font-mono text-[11px] uppercase tracking-widest text-arylide">
              ParkEase Ops
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-jonquil">Admin</p>
          </div>

          <nav aria-label="Admin navigation" className="mt-5 flex flex-wrap gap-1.5 md:flex-col">
            {ADMIN_LINKS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-sm px-3 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-jonquil text-ink'
                      : 'text-vanilla/90 hover:bg-olive/40'
                  }`
                }
              >
                <Icon size={17} weight="bold" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-6 space-y-2 border-t border-vanilla/20 pt-4">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-sm px-3 py-2 text-xs font-medium text-vanilla/85 hover:bg-olive/30"
          >
            <ArrowLeft size={14} weight="bold" /> Public Portal
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-xs font-medium text-arylide hover:bg-olive/30"
          >
            <SignOut size={14} weight="bold" /> Sign out
          </button>
        </div>
      </aside>

      <main className="p-5 sm:p-8">
        <Outlet />
      </main>
    </div>
  );
}

