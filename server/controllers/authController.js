import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { setAuthCookies, clearAuthCookies } from '../middleware/authMiddleware.js';
import { sendPasswordResetEmail, isEmailConfigured } from '../services/emailService.js';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

function updateStreak(user) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (!user.lastActiveDate) {
    user.streak = 1;
    user.lastActiveDate = today;
    return;
  }

  const last = new Date(user.lastActiveDate);
  last.setHours(0, 0, 0, 0);
  const diffDays = Math.round((today - last) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    user.streak = (user.streak || 0) + 1;
    user.lastActiveDate = today;
  } else if (diffDays > 1) {
    user.streak = 1;
    user.lastActiveDate = today;
  }
}

export async function register(req, res, next) {
  try {
    const { name, email, password, confirmPassword, skillLevel } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const allowedLevel = ['Beginner', 'Intermediate', 'Advanced'].includes(skillLevel)
      ? skillLevel
      : 'Beginner';

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      skillLevel: allowedLevel,
      streak: 1,
      lastActiveDate: new Date(),
    });

    const csrfToken = setAuthCookies(res, user._id.toString());
    res.status(201).json({ user: user.toJSON(), csrfToken });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    updateStreak(user);
    await user.save();

    const csrfToken = setAuthCookies(res, user._id.toString());
    res.json({ user: user.toJSON(), csrfToken });
  } catch (err) {
    next(err);
  }
}

export async function logout(_req, res) {
  clearAuthCookies(res);
  res.json({ message: 'Logged out successfully.' });
}

export async function getMe(req, res) {
  res.json({ user: req.user.toJSON() });
}

export async function forgotPassword(req, res, next) {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    if (!isEmailConfigured()) {
      return res.status(503).json({
        message: 'Email service is not configured on the server. Set EMAIL_USER and EMAIL_PASS in server/.env.',
      });
    }

    const user = await User.findOne({ email });
    const genericMessage =
      'If an account with that email exists, a password reset email has been sent.';

    if (!user) {
      return res.json({ message: genericMessage });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    await user.save();

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${clientUrl}/reset-password?token=${rawToken}`;

    try {
      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
      });
    } catch (emailErr) {
      user.resetPasswordTokenHash = '';
      user.resetPasswordExpires = null;
      await user.save();
      return next(emailErr);
    }

    res.json({ message: genericMessage });
  } catch (err) {
    next(err);
  }
}

export async function validateResetToken(req, res, next) {
  try {
    const token = typeof req.query.token === 'string' ? req.query.token.trim() : '';
    if (!token) {
      return res.status(400).json({ valid: false, message: 'Reset token is missing.' });
    }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    }).select('_id');

    if (!user) {
      return res.status(400).json({ valid: false, message: 'Invalid or expired password reset link.' });
    }

    res.json({ valid: true });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, password, confirmPassword } = req.body;
    if (!token || typeof token !== 'string') {
      return res.status(400).json({ message: 'Reset token is required.' });
    }
    if (!password || password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return res.status(400).json({
        message: 'New password must be at least 8 characters and include both a letter and a number.',
      });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    const tokenHash = crypto.createHash('sha256').update(token.trim()).digest('hex');
    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+resetPasswordTokenHash +resetPasswordExpires +passwordHash +passwordChangedAt');

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired password reset token.' });
    }

    user.passwordHash = await bcrypt.hash(password, 12);
    user.resetPasswordTokenHash = '';
    user.resetPasswordExpires = null;
    user.passwordChangedAt = new Date();
    await user.save();

    clearAuthCookies(res);
    res.json({ message: 'Password has been reset successfully. You can now sign in.' });
  } catch (err) {
    next(err);
  }
}
