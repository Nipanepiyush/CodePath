import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { setAuthCookies, clearAuthCookies } from '../middleware/authMiddleware.js';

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
