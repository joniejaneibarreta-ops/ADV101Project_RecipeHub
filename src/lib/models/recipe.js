import { query, transaction } from '../db.js';

// Get all recipes with user and category info
export async function getAllRecipes(limit = 50, offset = 0) {
    const sql = `
    SELECT 
      r.*,
      u.username as author,
      c.name as category_name,
      (SELECT COUNT(*) FROM recipe_images WHERE recipe_id = r.id) as image_count
    FROM recipes r
    JOIN users u ON r.user_id = u.id
    JOIN categories c ON r.category_id = c.id
    ORDER BY r.created_at DESC
    LIMIT ? OFFSET ?
  `;

    return await query(sql, [limit, offset]);
}

// Get recipe by ID with full details
export async function getRecipeById(id) {
    const sql = `
    SELECT 
      r.*,
      u.username as author,
      u.id as author_id,
      c.name as category_name
    FROM recipes r
    JOIN users u ON r.user_id = u.id
    JOIN categories c ON r.category_id = c.id
    WHERE r.id = ?
  `;

    const results = await query(sql, [id]);
    if (!results || results.length === 0) {
        return null;
    }

    const recipe = results[0];

    // Get ingredients
    const ingredientsSql = `
    SELECT 
      ri.id,
      ri.quantity,
      ri.unit,
      i.id as ingredient_id,
      i.name as ingredient_name
    FROM recipe_ingredients ri
    JOIN ingredients i ON ri.ingredient_id = i.id
    WHERE ri.recipe_id = ?
  `;

    recipe.ingredients = await query(ingredientsSql, [id]);

    // Get images (return image IDs and types, not the actual blob data)
    const imagesSql = `
    SELECT id, image_type, is_primary, created_at
    FROM recipe_images
    WHERE recipe_id = ?
    ORDER BY is_primary DESC, created_at ASC
  `;

    recipe.images = await query(imagesSql, [id]);

    return recipe;
}

// Get recipes by user ID
export async function getRecipesByUserId(userId, limit = 50, offset = 0) {
    const sql = `
    SELECT 
      r.*,
      u.username as author,
      c.name as category_name,
      (SELECT COUNT(*) FROM recipe_images WHERE recipe_id = r.id) as image_count
    FROM recipes r
    JOIN users u ON r.user_id = u.id
    JOIN categories c ON r.category_id = c.id
    WHERE r.user_id = ?
    ORDER BY r.created_at DESC
    LIMIT ? OFFSET ?
  `;

    return await query(sql, [userId, limit, offset]);
}

// Create new recipe with ingredients
export async function createRecipe(recipeData) {
    return await transaction(async (connection) => {
        // Insert recipe
        const recipeSql = `
      INSERT INTO recipes (user_id, category_id, title, description, instructions, prep_time, cook_time, servings)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

        const [recipeResult] = await connection.execute(recipeSql, [
            recipeData.user_id,
            recipeData.category_id,
            recipeData.title,
            recipeData.description,
            recipeData.instructions,
            recipeData.prep_time,
            recipeData.cook_time,
            recipeData.servings
        ]);

        const recipeId = recipeResult.insertId;

        // Insert ingredients
        if (recipeData.ingredients && recipeData.ingredients.length > 0) {
            for (const ingredient of recipeData.ingredients) {
                // Check if ingredient exists, if not create it
                const [existingIngredient] = await connection.execute(
                    'SELECT id FROM ingredients WHERE name = ?',
                    [ingredient.name]
                );

                let ingredientId;
                if (existingIngredient.length > 0) {
                    ingredientId = existingIngredient[0].id;
                } else {
                    const [newIngredient] = await connection.execute(
                        'INSERT INTO ingredients (name) VALUES (?)',
                        [ingredient.name]
                    );
                    ingredientId = newIngredient.insertId;
                }

                // Link ingredient to recipe
                await connection.execute(
                    'INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES (?, ?, ?, ?)',
                    [recipeId, ingredientId, ingredient.quantity, ingredient.unit]
                );
            }
        }

        return recipeId;
    });
}

// Update recipe
export async function updateRecipe(id, recipeData) {
    return await transaction(async (connection) => {
        // Update recipe
        const recipeSql = `
      UPDATE recipes
      SET category_id = ?, title = ?, description = ?, instructions = ?, 
          prep_time = ?, cook_time = ?, servings = ?
      WHERE id = ?
    `;

        await connection.execute(recipeSql, [
            recipeData.category_id,
            recipeData.title,
            recipeData.description,
            recipeData.instructions,
            recipeData.prep_time,
            recipeData.cook_time,
            recipeData.servings,
            id
        ]);

        // Delete existing ingredients
        await connection.execute('DELETE FROM recipe_ingredients WHERE recipe_id = ?', [id]);

        // Insert new ingredients
        if (recipeData.ingredients && recipeData.ingredients.length > 0) {
            for (const ingredient of recipeData.ingredients) {
                // Check if ingredient exists, if not create it
                const [existingIngredient] = await connection.execute(
                    'SELECT id FROM ingredients WHERE name = ?',
                    [ingredient.name]
                );

                let ingredientId;
                if (existingIngredient.length > 0) {
                    ingredientId = existingIngredient[0].id;
                } else {
                    const [newIngredient] = await connection.execute(
                        'INSERT INTO ingredients (name) VALUES (?)',
                        [ingredient.name]
                    );
                    ingredientId = newIngredient.insertId;
                }

                // Link ingredient to recipe
                await connection.execute(
                    'INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES (?, ?, ?, ?)',
                    [id, ingredientId, ingredient.quantity, ingredient.unit]
                );
            }
        }

        return true;
    });
}

// Delete recipe
export async function deleteRecipe(id) {
    const sql = 'DELETE FROM recipes WHERE id = ?';
    const result = await query(sql, [id]);
    return result.affectedRows > 0;
}

// Search recipes by title
export async function searchRecipes(searchTerm, limit = 50) {
    const sql = `
    SELECT 
      r.*,
      u.username as author,
      c.name as category_name,
      (SELECT COUNT(*) FROM recipe_images WHERE recipe_id = r.id) as image_count
    FROM recipes r
    JOIN users u ON r.user_id = u.id
    JOIN categories c ON r.category_id = c.id
    WHERE r.title LIKE ? OR r.description LIKE ?
    ORDER BY r.created_at DESC
    LIMIT ?
  `;

    const searchPattern = `%${searchTerm}%`;
    return await query(sql, [searchPattern, searchPattern, limit]);
}

export default {
    getAllRecipes,
    getRecipeById,
    getRecipesByUserId,
    createRecipe,
    updateRecipe,
    deleteRecipe,
    searchRecipes
};