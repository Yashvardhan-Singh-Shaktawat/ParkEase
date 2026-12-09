import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import * as Tabs from '@radix-ui/react-tabs';
import { UserCircle } from '@phosphor-icons/react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';

export default function Auth() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { login, register } = useAuth();

  const [tab, setTab] = useState(pathname === '/register' ? 'register' : 'login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedIn = await login(email, password);
      if (loggedIn?.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/reservations', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Sign in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({ name, email, phone, password });
      navigate('/reservations', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="paper-grain flex min-h-[calc(100vh-64px)] items-center justify-center bg-paper px-4 py-12">
      <div className="relative z-10 w-full max-w-md rounded-sm border-2 border-moss bg-vanilla p-7 shadow-hard">
        <div className="flex items-center gap-3 border-b-2 border-moss pb-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-sm border-2 border-moss bg-jonquil text-ink">
            <UserCircle size={22} weight="bold" />
          </span>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-olive">
              ParkEase Account
            </p>
            <h1 className="font-display text-2xl font-extrabold text-moss">
              {tab === 'login' ? 'Sign in' : 'Create account'}
            </h1>
          </div>
        </div>

        <Tabs.Root
          value={tab}
          onValueChange={(v) => {
            setTab(v);
            setError('');
          }}
          className="mt-5"
        >
          <Tabs.List className="grid grid-cols-2 rounded-sm border-2 border-moss bg-paper p-1">
            <Tabs.Trigger
              value="login"
              className="rounded-sm py-2 font-mono text-xs font-medium uppercase text-moss data-[state=active]:bg-jonquil data-[state=active]:text-ink"
            >
              Sign In
            </Tabs.Trigger>
            <Tabs.Trigger
              value="register"
              className="rounded-sm py-2 font-mono text-xs font-medium uppercase text-moss data-[state=active]:bg-jonquil data-[state=active]:text-ink"
            >
              Create Account
            </Tabs.Trigger>
          </Tabs.List>

          <Tabs.Content value="login" className="mt-5">
            <form onSubmit={handleLogin} className="space-y-4">
              <label className="block">
                <span className="font-mono text-xs uppercase tracking-wider text-moss">
                  Email
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2.5 text-sm font-medium text-moss"
                />
              </label>

              <label className="block">
                <span className="font-mono text-xs uppercase tracking-wider text-moss">
                  Password
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2.5 text-sm font-medium text-moss"
                />
              </label>

              {error && (
                <p className="rounded-sm border border-clay bg-clay/10 px-3 py-2 text-xs font-semibold text-clay">
                  {error}
                </p>
              )}

              <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
                {submitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
          </Tabs.Content>

          <Tabs.Content value="register" className="mt-5">
            <form onSubmit={handleRegister} className="space-y-4">
              <label className="block">
                <span className="font-mono text-xs uppercase tracking-wider text-moss">
                  Full Name
                </span>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2.5 text-sm font-medium text-moss"
                />
              </label>

              <label className="block">
                <span className="font-mono text-xs uppercase tracking-wider text-moss">
                  Email
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2.5 text-sm font-medium text-moss"
                />
              </label>

              <label className="block">
                <span className="font-mono text-xs uppercase tracking-wider text-moss">
                  Mobile Number
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9829011223"
                  className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2.5 text-sm font-medium text-moss"
                />
              </label>

              <label className="block">
                <span className="font-mono text-xs uppercase tracking-wider text-moss">
                  Password (min 6 chars)
                </span>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2.5 text-sm font-medium text-moss"
                />
              </label>

              {error && (
                <p className="rounded-sm border border-clay bg-clay/10 px-3 py-2 text-xs font-semibold text-clay">
                  {error}
                </p>
              )}

              <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
                {submitting ? 'Creating account...' : 'Create Account'}
              </Button>
            </form>
          </Tabs.Content>
        </Tabs.Root>

        <div className="mt-5 border-t border-moss/20 pt-4 text-center">
          <Link to="/" className="font-mono text-xs uppercase text-moss hover:underline">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

