import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  };
}

export function setAuthCookies(res, userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }
  const token = jwt.sign({ id: userId }, secret, { expiresIn: '7d' });
  const csrfToken = crypto.randomBytes(24).toString('hex');
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);

  res.cookie('codepath_token', token, getCookieOptions());
  res.cookie('codepath_csrf', csrfToken, {
    httpOnly: false, // readable by frontend JS to send in X-CSRF-Token header
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
  return { token, csrfToken };
}

export function clearAuthCookies(res) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);
  const base = { secure: isProd, sameSite: isProd ? 'none' : 'lax', path: '/' };
  res.clearCookie('codepath_token', { ...base, httpOnly: true });
  res.clearCookie('codepath_csrf', { ...base, httpOnly: false });
}

export async function protect(req, res, next) {
  try {
    let token = req.cookies?.codepath_token;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authenticated. Please log in.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('+passwordChangedAt');
    if (!user) {
      return res.status(401).json({ message: 'User account no longer exists.' });
    }
    if (user.passwordChangedAt && decoded.iat * 1000 < user.passwordChangedAt.getTime()) {
      return res.status(401).json({ message: 'Password was recently changed. Please log in again.' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session. Please log in again.' });
  }
}

export function verifyCsrf(req, res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) return next();

  // Only enforce double-submit CSRF when cookie-based auth is present
  if (!req.cookies?.codepath_token) return next();

  const cookieToken = req.cookies?.codepath_csrf;
  const headerToken = req.headers['x-csrf-token'];
  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return res.status(403).json({ message: 'Invalid or missing CSRF token.' });
  }
  next();
}
