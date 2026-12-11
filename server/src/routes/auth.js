import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { createUser, findUserByEmail } from '../utils/store.js';
import { requireAuth, sanitizeUser, signAuthToken } from '../middleware/auth.js';

const router = Router();

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, phone = '', password, ward } = req.body || {};

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ error: 'Please provide your full name (at least 2 characters).' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await createUser({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: String(phone).trim(),
      passwordHash,
      role: 'citizen',
      ward: ward?.trim() || 'Connaught Place Ward 12',
      department: ''
    });

    const token = signAuthToken(created);
    return res.status(201).json({
      token,
      user: sanitizeUser(created)
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password, expectedRole, portalRole } = req.body || {};
    const targetRole = expectedRole || portalRole;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (targetRole && user.role !== targetRole) {
      return res.status(403).json({
        error:
          targetRole === 'admin'
            ? 'This account does not have Administrator privileges. Use the Citizen Portal instead.'
            : 'Administrator accounts must sign in through the Admin Portal.'
      });
    }

    const token = signAuthToken(user);
    return res.json({
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

export default router;
