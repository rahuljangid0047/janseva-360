import jwt from 'jsonwebtoken';

const getJwtSecret = () =>
  process.env.JWT_SECRET?.trim() || 'janseva360-dev-jwt-secret-key';

export function signToken(user) {
  return jwt.sign(
    {
      id: String(user.id || user._id),
      email: user.email,
      name: user.name,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

export function optionalAuth(req, _res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next();
  }
  const token = header.slice(7).trim();
  try {
    req.user = jwt.verify(token, getJwtSecret());
  } catch {
    // Invalid optional token is ignored so public routes remain accessible
  }
  next();
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  const token = header.slice(7).trim();
  try {
    req.user = jwt.verify(token, getJwtSecret());
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token.' });
  }
}

export function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin privileges required for this action.' });
    }
    next();
  });
}
