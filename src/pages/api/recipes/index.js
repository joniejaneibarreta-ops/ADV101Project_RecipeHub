import { getAllRecipes, createRecipe, searchRecipes } from '../../../lib/models/recipe.js';
import { requireAuth, optionalAuth } from '../../../middleware/authMiddleware.js';

async function recipesHandler(req, res) {
    if (req.method === 'GET') {
        try {
            const { search, limit = 50, offset = 0 } = req.query;

            let recipes;
            if (search) {
                recipes = await searchRecipes(search, parseInt(limit));
            } else {
                recipes = await getAllRecipes(parseInt(limit), parseInt(offset));
            }

            return res.status(200).json({ success: true, recipes });
        } catch (error) {
            console.error('Get recipes error:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

    if (req.method === 'POST') {
        try {
            const { category_id, title, description, instructions, prep_time, cook_time, servings, ingredients } = req.body;

            // Validation
            if (!title || !instructions || !category_id) {
                return res.status(400).json({ error: 'Title, instructions, and category are required' });
            }

            const recipeData = {
                user_id: req.user.id,
                category_id: parseInt(category_id),
                title,
                description: description || '',
                instructions,
                prep_time: prep_time ? parseInt(prep_time) : null,
                cook_time: cook_time ? parseInt(cook_time) : null,
                servings: servings ? parseInt(servings) : 1,
                ingredients: ingredients || []
            };

            const recipeId = await createRecipe(recipeData);

            return res.status(201).json({
                success: true,
                recipeId,
                message: 'Recipe created successfully'
            });
        } catch (error) {
            console.error('Create recipe error:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

    return res.status(405).json({ error: 'Method not allowed' });
}

export default async function handler(req, res) {
    if (req.method === 'GET') {
        return optionalAuth(req, res, recipesHandler);
    } else {
        return requireAuth(req, res, recipesHandler);
    }
}