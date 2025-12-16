import { getRecipeById, updateRecipe, deleteRecipe } from '../../../lib/models/recipe.js';
import { requireAuth, optionalAuth } from '../../../middleware/authMiddleware.js';

async function recipeHandler(req, res) {
    const { id } = req.query;

    if (req.method === 'GET') {
        try {
            const recipe = await getRecipeById(parseInt(id));

            if (!recipe) {
                return res.status(404).json({ error: 'Recipe not found' });
            }

            return res.status(200).json({ success: true, recipe });
        } catch (error) {
            console.error('Get recipe error:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

    if (req.method === 'PUT') {
        try {
            const recipe = await getRecipeById(parseInt(id));

            if (!recipe) {
                return res.status(404).json({ error: 'Recipe not found' });
            }

            // Check if user owns the recipe
            if (recipe.user_id !== req.user.id) {
                return res.status(403).json({ error: 'You can only edit your own recipes' });
            }

            const { category_id, title, description, instructions, prep_time, cook_time, servings, ingredients } = req.body;

            // Validation
            if (!title || !instructions || !category_id) {
                return res.status(400).json({ error: 'Title, instructions, and category are required' });
            }

            const recipeData = {
                category_id: parseInt(category_id),
                title,
                description: description || '',
                instructions,
                prep_time: prep_time ? parseInt(prep_time) : null,
                cook_time: cook_time ? parseInt(cook_time) : null,
                servings: servings ? parseInt(servings) : 1,
                ingredients: ingredients || []
            };

            await updateRecipe(parseInt(id), recipeData);

            return res.status(200).json({
                success: true,
                message: 'Recipe updated successfully'
            });
        } catch (error) {
            console.error('Update recipe error:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

    if (req.method === 'DELETE') {
        try {
            const recipe = await getRecipeById(parseInt(id));

            if (!recipe) {
                return res.status(404).json({ error: 'Recipe not found' });
            }

            // Check if user owns the recipe
            if (recipe.user_id !== req.user.id) {
                return res.status(403).json({ error: 'You can only delete your own recipes' });
            }

            await deleteRecipe(parseInt(id));

            return res.status(200).json({
                success: true,
                message: 'Recipe deleted successfully'
            });
        } catch (error) {
            console.error('Delete recipe error:', error);
            return res.status(500).json({ error: 'Internal server error' });
        }
    }

    return res.status(405).json({ error: 'Method not allowed' });
}

export default async function handler(req, res) {
    if (req.method === 'GET') {
        return optionalAuth(req, res, recipeHandler);
    } else {
        return requireAuth(req, res, recipeHandler);
    }
}