import { searchIngredients, getAllIngredients } from '../../../lib/models/ingredient.js';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { search, limit = 20 } = req.query;

        let ingredients;
        if (search) {
            ingredients = await searchIngredients(search, parseInt(limit));
        } else {
            ingredients = await getAllIngredients(parseInt(limit));
        }

        return res.status(200).json({ success: true, ingredients });
    } catch (error) {
        console.error('Get ingredients error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}