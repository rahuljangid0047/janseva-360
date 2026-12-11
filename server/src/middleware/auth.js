import jwt from 'jsonwebtoken';
import { findUserById } from '../utils/store.js';

const getJwtSecret = () =>
  process.env.JWT_SECRET || 'janseva360_super_secret_civic_key_2026';

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

async function resolveUserFromHeader(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const decoded = jwt.verify(token, getJwtSecret());
  const user = await findUserById(decoded.sub);
  return user || null;
}

export async function optionalAuth(req, _res, next) {
  try {
    const user = await resolveUserFromHeader(req);
    if (user) req.user = sanitizeUser(user);
  } catch {
    // Invalid optional token is treated as anonymous request
  }
  next();
}

export async function requireAuth(req, res, next) {
  try {
    const user = await resolveUserFromHeader(req);
    if (!user) {
      return res.status(401).json({
        error: 'Authentication required. Please sign in to continue.'
      });
    }
    req.user = sanitizeUser(user);
    return next();
  } catch {
    return res.status(401).json({
      error: 'Session expired or invalid token. Please sign in again.'
    });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      error: 'Administrator privileges required to access this resource.'
    });
  }
  return next();
}
