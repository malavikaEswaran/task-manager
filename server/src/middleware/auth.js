import jwt from 'jsonwebtoken';

/**
 * Middleware that verifies the Bearer JWT in the Authorization header
 * and attaches the authenticated user's ID to req.userId.
 */
export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Authentication token missing' });
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET is not configured');
    }

    const decoded = jwt.verify(token, secret);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    if (err.message === 'JWT_SECRET is not configured') {
      return next(err);
    }
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}
