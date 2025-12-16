import { query } from '../db.js';
import { hashPassword, comparePassword } from '../auth.js';

// Create new user
export async function createUser(username, email, password) {
    const passwordHash = await hashPassword(password);

    const sql = `
    INSERT INTO users (username, email, password_hash)
    VALUES (?, ?, ?)
  `;

    const result = await query(sql, [username, email, passwordHash]);
    return result.insertId;
}

// Find user by email
export async function findUserByEmail(email) {
    const sql = 'SELECT * FROM users WHERE email = ?';
    const results = await query(sql, [email]);
    return results[0] || null;
}

// Find user by username
export async function findUserByUsername(username) {
    const sql = 'SELECT * FROM users WHERE username = ?';
    const results = await query(sql, [username]);
    return results[0] || null;
}

// Find user by ID
export async function findUserById(id) {
    const sql = 'SELECT id, username, email, created_at FROM users WHERE id = ?';
    const results = await query(sql, [id]);
    return results[0] || null;
}

// Verify user credentials
export async function verifyCredentials(email, password) {
    const user = await findUserByEmail(email);

    if (!user) {
        return null;
    }

    const isValid = await comparePassword(password, user.password_hash);

    if (!isValid) {
        return null;
    }

    // Return user without password hash
    const { password_hash, ...userWithoutPassword } = user;
    return userWithoutPassword;
}

// Check if email exists
export async function emailExists(email) {
    const user = await findUserByEmail(email);
    return !!user;
}

// Check if username exists
export async function usernameExists(username) {
    const user = await findUserByUsername(username);
    return !!user;
}

export default {
    createUser,
    findUserByEmail,
    findUserByUsername,
    findUserById,
    verifyCredentials,
    emailExists,
    usernameExists
};