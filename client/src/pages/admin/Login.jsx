import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LockKey } from '@phosphor-icons/react';
import { apiFetch, setAdminToken } from '../../lib/api';
import { Button } from '../../components/ui/Button';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@parkease.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      const account = res.user || res.admin;
      if (account?.role !== 'admin') {
        setError('This account does not have admin privileges.');
        return;
      }
      setAdminToken(res.token);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Check credentials and ensure API server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="paper-grain flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="relative z-10 w-full max-w-md rounded-sm border-2 border-moss bg-vanilla p-7 shadow-hard">
        <div className="flex items-center gap-3 border-b-2 border-moss pb-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-sm border-2 border-moss bg-jonquil text-ink">
            <LockKey size={20} weight="bold" />
          </span>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-olive">
              ParkEase Operations
            </p>
            <h1 className="font-display text-2xl font-extrabold text-moss">Admin Sign In</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="font-mono text-xs uppercase tracking-wider text-moss">
              Admin Email
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
              placeholder="Enter admin password"
              className="mt-1 w-full rounded-sm border-2 border-moss bg-paper px-3 py-2.5 text-sm font-medium text-moss"
            />
          </label>

          {error && (
            <p className="rounded-sm border border-clay bg-clay/10 px-3 py-2 text-xs font-semibold text-clay">
              {error}
            </p>
          )}

          <Button type="submit" variant="primary" size="lg" disabled={loading} className="w-full">
            {loading ? 'Signing in...' : 'Enter Admin Console'}
          </Button>
        </form>

        <div className="mt-5 border-t border-moss/20 pt-4 text-center">
          <Link to="/" className="font-mono text-xs uppercase text-moss hover:underline">
            ← Return to public site
          </Link>
        </div>
      </div>
    </div>
  );
}

