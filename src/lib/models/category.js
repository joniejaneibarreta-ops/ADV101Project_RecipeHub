import { query } from '../db.js';

// Get all categories
export async function getAllCategories() {
    const sql = `
    SELECT 
      c.*,
      COUNT(r.id) as recipe_count
    FROM categories c
    LEFT JOIN recipes r ON c.id = r.category_id
    GROUP BY c.id
    ORDER BY c.name ASC
  `;

    return await query(sql);
}

// Get category by ID
export async function getCategoryById(id) {
    const sql = 'SELECT * FROM categories WHERE id = ?';
    const results = await query(sql, [id]);
    return results[0] || null;
}

// Get category by name
export async function getCategoryByName(name) {
    const sql = 'SELECT * FROM categories WHERE name = ?';
    const results = await query(sql, [name]);
    return results[0] || null;
}

export default {
    getAllCategories,
    getCategoryById,
    getCategoryByName
};