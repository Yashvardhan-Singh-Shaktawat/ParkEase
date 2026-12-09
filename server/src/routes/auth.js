import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import User from '../models/User.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().optional().default(''),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function signUserToken(userPayload) {
  const secret = process.env.JWT_SECRET || 'parkease-dev-secret';
  return jwt.sign(userPayload, secret, { expiresIn: '7d' });
}

function setAuthCookie(res, token) {
  res.cookie('parkease_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.validatedBody;
    const normalizedEmail = email.toLowerCase().trim();

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@parkease.com').toLowerCase();
    if (normalizedEmail === adminEmail) {
      return res.status(409).json({ error: 'This email is reserved' });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      passwordHash,
      role: 'user',
    });

    const userObj = {
      id: created._id.toString(),
      name: created.name,
      email: created.email,
      phone: created.phone,
      role: created.role,
    };
    const token = signUserToken(userObj);
    setAuthCookie(res, token);

    return res.status(201).json({ token, user: userObj });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.validatedBody;
    const normalizedEmail = email.toLowerCase().trim();
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@parkease.com').toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'parkease-admin-2026';

    if (normalizedEmail === adminEmail && password === adminPassword) {
      const adminObj = {
        id: 'env-admin',
        name: 'ParkEase Admin',
        email: adminEmail,
        phone: '',
        role: 'admin',
      };
      const token = signUserToken(adminObj);
      setAuthCookie(res, token);
      return res.json({ token, user: adminObj, admin: adminObj });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const userObj = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    };
    const token = signUserToken(userObj);
    setAuthCookie(res, token);

    return res.json({
      token,
      user: userObj,
      ...(user.role === 'admin' ? { admin: userObj } : {}),
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie('parkease_token');
  res.clearCookie('parkease_admin_token');
  return res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({
    user: req.user,
    ...(req.user?.role === 'admin' ? { admin: req.user } : {}),
  });
});

export default router;
