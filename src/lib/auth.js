import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Hash password
export async function hashPassword(password) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
}

// Compare password with hash
export async function comparePassword(password, hash) {
    return bcrypt.compare(password, hash);
}

// Generate JWT token
export function generateToken(payload) {
    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN
    });
}

// Verify JWT token
export function verifyToken(token) {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        return null;
    }
}

// Extract token from request cookies
export function getTokenFromCookies(req) {
    const cookies = req.headers.cookie;
    if (!cookies) return null;

    const tokenCookie = cookies
        .split(';')
        .find(c => c.trim().startsWith('token='));

    if (!tokenCookie) return null;

    return tokenCookie.split('=')[1];
}

// Validate email format
export function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Validate password strength
export function isValidPassword(password) {
    // At least 6 characters
    return password && password.length >= 6;
}

export default {
    hashPassword,
    comparePassword,
    generateToken,
    verifyToken,
    getTokenFromCookies,
    isValidEmail,
    isValidPassword
};