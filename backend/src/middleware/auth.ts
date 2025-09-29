import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
      };
    }
  }
}

/**
 * Middleware to authenticate JWT tokens
 */
export const authenticateToken = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    res.status(401).json({
      error: 'Authentication Error',
      message: 'Access token is required',
    });
    return;
  }

  try {
    const jwtSecret = process.env.JWT_SECRET || 'your-secret-key';

    const decoded = jwt.verify(token, jwtSecret) as { userId: string; email: string };

    if (!decoded.userId || !decoded.email) {
      res.status(401).json({
        error: 'Authentication Error',
        message: 'Invalid token payload',
      });
      return;
    }

    req.user = {
      id: decoded.userId,
      email: decoded.email,
    };

    next();
  } catch (error) {
    console.error('JWT verification error:', error);
    res.status(401).json({
      error: 'Authentication Error',
      message: 'Invalid or expired token',
    });
  }
};

/**
 * Optional authentication middleware - doesn't fail if no token
 */
export const optionalAuth = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    next();
    return;
  }

  try {
    const jwtSecret = process.env.JWT_SECRET || 'your-secret-key';

    const decoded = jwt.verify(token, jwtSecret) as { userId: string; email: string };

    if (decoded.userId && decoded.email) {
      req.user = {
        id: decoded.userId,
        email: decoded.email,
      };
    }
  } catch (error) {
    // Ignore invalid tokens for optional auth
    console.log('Optional auth: Invalid token ignored');
  }

  next();
};
