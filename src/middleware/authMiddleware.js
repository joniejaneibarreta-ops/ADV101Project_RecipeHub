import { verifyToken, getTokenFromCookies } from '../lib/auth.js';
import { findUserById } from '../lib/models/user.js';

export async function requireAuth(req, res, handler) {
    try {
        // Get token from cookies
        const token = getTokenFromCookies(req);

        if (!token) {
            return res.status(401).json({ error: 'Authentication required' });
        }

        // Verify token
        const decoded = verifyToken(token);

        if (!decoded) {
            return res.status(401).json({ error: 'Invalid or expired token' });
        }

        // Get user from database
        const user = await findUserById(decoded.userId);

        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }

        // Attach user to request
        req.user = user;

        // Call the handler
        return await handler(req, res);
    } catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}

export async function optionalAuth(req, res, handler) {
    try {
        const token = getTokenFromCookies(req);

        if (token) {
            const decoded = verifyToken(token);

            if (decoded) {
                const user = await findUserById(decoded.userId);
                if (user) {
                    req.user = user;
                }
            }
        }

        return await handler(req, res);
    } catch (error) {
        console.error('Optional auth middleware error:', error);
        return await handler(req, res);
    }
}

export default { requireAuth, optionalAuth };