import { getAllCategories } from '../../../lib/models/category.js';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const categories = await getAllCategories();
        return res.status(200).json({ success: true, categories });
    } catch (error) {
        console.error('Get categories error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}