import { requireAuth } from '../../../middleware/authMiddleware.js';

async function meHandler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        // User is already attached by requireAuth middleware
        return res.status(200).json({
            success: true,
            user: req.user
        });
    } catch (error) {
        console.error('Get user error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}

export default async function handler(req, res) {
    return requireAuth(req, res, meHandler);
}