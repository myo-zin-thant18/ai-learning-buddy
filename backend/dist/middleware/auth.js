import jwt from 'jsonwebtoken';
/**
 * Middleware to authenticate JWT tokens
 */
export const authenticateToken = (req, res, next) => {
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
        const decoded = jwt.verify(token, jwtSecret);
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
    }
    catch (error) {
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
export const optionalAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
        next();
        return;
    }
    try {
        const jwtSecret = process.env.JWT_SECRET || 'your-secret-key';
        const decoded = jwt.verify(token, jwtSecret);
        if (decoded.userId && decoded.email) {
            req.user = {
                id: decoded.userId,
                email: decoded.email,
            };
        }
    }
    catch (error) {
        // Ignore invalid tokens for optional auth
        console.log('Optional auth: Invalid token ignored');
    }
    next();
};
//# sourceMappingURL=auth.js.map