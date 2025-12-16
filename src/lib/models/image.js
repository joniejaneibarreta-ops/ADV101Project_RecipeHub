import { query } from '../db.js';

// Save image to database as BLOB
export async function saveImage(recipeId, imageBuffer, imageType, isPrimary = false) {
    // If this is set as primary, unset other primary images for this recipe
    if (isPrimary) {
        await query(
            'UPDATE recipe_images SET is_primary = FALSE WHERE recipe_id = ?',
            [recipeId]
        );
    }

    const sql = `
    INSERT INTO recipe_images (recipe_id, image_data, image_type, is_primary)
    VALUES (?, ?, ?, ?)
  `;

    const result = await query(sql, [recipeId, imageBuffer, imageType, isPrimary]);
    return result.insertId;
}

// Get image by ID (returns the actual BLOB data)
export async function getImageById(id) {
    const sql = 'SELECT * FROM recipe_images WHERE id = ?';
    const results = await query(sql, [id]);
    return results[0] || null;
}

// Get all images for a recipe
export async function getImagesByRecipeId(recipeId) {
    const sql = `
    SELECT id, image_type, is_primary, created_at
    FROM recipe_images
    WHERE recipe_id = ?
    ORDER BY is_primary DESC, created_at ASC
  `;

    return await query(sql, [recipeId]);
}

// Get primary image for a recipe
export async function getPrimaryImage(recipeId) {
    const sql = `
    SELECT *
    FROM recipe_images
    WHERE recipe_id = ? AND is_primary = TRUE
    LIMIT 1
  `;

    const results = await query(sql, [recipeId]);
    return results[0] || null;
}

// Delete image
export async function deleteImage(id) {
    const sql = 'DELETE FROM recipe_images WHERE id = ?';
    const result = await query(sql, [id]);
    return result.affectedRows > 0;
}

// Delete all images for a recipe
export async function deleteImagesByRecipeId(recipeId) {
    const sql = 'DELETE FROM recipe_images WHERE recipe_id = ?';
    const result = await query(sql, [recipeId]);
    return result.affectedRows;
}

// Set image as primary
export async function setImageAsPrimary(imageId, recipeId) {
    // First, unset all primary images for this recipe
    await query(
        'UPDATE recipe_images SET is_primary = FALSE WHERE recipe_id = ?',
        [recipeId]
    );

    // Then set this image as primary
    const sql = 'UPDATE recipe_images SET is_primary = TRUE WHERE id = ? AND recipe_id = ?';
    const result = await query(sql, [imageId, recipeId]);
    return result.affectedRows > 0;
}

export default {
    saveImage,
    getImageById,
    getImagesByRecipeId,
    getPrimaryImage,
    deleteImage,
    deleteImagesByRecipeId,
    setImageAsPrimary
};