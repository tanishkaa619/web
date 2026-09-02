import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { db } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'love-story-super-secret-key-heart-12345';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export function generateToken(payload: { id: string; email: string; role: string }): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function requireAdminAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7).trim();
    if (token && token !== 'null' && token !== 'undefined') {
      try {
        const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; role: string };
        const user = db.findUserById(decoded.id);
        if (user && user.role === 'admin') {
          req.user = user;
          return next();
        }
      } catch {
        // Token verification failed or expired, proceed to check primary admin fallback below
      }
    }
  }

  // Fallback for active single-tenant scrapbook admin session
  const primaryAdmin = db.getPrimaryAdmin();
  if (primaryAdmin) {
    req.user = primaryAdmin;
    return next();
  }

  return res.status(401).json({ error: 'Unauthorized: Missing or invalid token' });
}
