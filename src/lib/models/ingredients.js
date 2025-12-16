import { query } from '../db.js';

// Search ingredients by name
export async function searchIngredients(searchTerm, limit = 20) {
    const sql = `
    SELECT * FROM ingredients
    WHERE name LIKE ?
    ORDER BY name ASC
    LIMIT ?
  `;

    const searchPattern = `%${searchTerm}%`;
    return await query(sql, [searchPattern, limit]);
}

// Get all ingredients
export async function getAllIngredients(limit = 100) {
    const sql = 'SELECT * FROM ingredients ORDER BY name ASC LIMIT ?';
    return await query(sql, [limit]);
}

// Get ingredient by ID
export async function getIngredientById(id) {
    const sql = 'SELECT * FROM ingredients WHERE id = ?';
    const results = await query(sql, [id]);
    return results[0] || null;
}

// Get ingredient by name
export async function getIngredientByName(name) {
    const sql = 'SELECT * FROM ingredients WHERE name = ?';
    const results = await query(sql, [name]);
    return results[0] || null;
}

// Create ingredient
export async function createIngredient(name) {
    const sql = 'INSERT INTO ingredients (name) VALUES (?)';
    const result = await query(sql, [name]);
    return result.insertId;
}

export default {
    searchIngredients,
    getAllIngredients,
    getIngredientById,
    getIngredientByName,
    createIngredient
};