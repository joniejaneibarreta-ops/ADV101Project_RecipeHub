import { createUser, emailExists, usernameExists } from '../../../lib/models/user.js';
import { isValidEmail, isValidPassword, generateToken } from '../../../lib/auth.js';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { username, email, password } = req.body;

        // Validation
        if (!username || !email || !password) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        if (!isValidPassword(password)) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }

        if (username.length < 3) {
            return res.status(400).json({ error: 'Username must be at least 3 characters' });
        }

        // Check if email already exists
        if (await emailExists(email)) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Check if username already exists
        if (await usernameExists(username)) {
            return res.status(400).json({ error: 'Username already taken' });
        }

        // Create user
        const userId = await createUser(username, email, password);

        // Generate token
        const token = generateToken({ userId, email, username });

        // Set cookie
        res.setHeader('Set-Cookie', `token=${token}; HttpOnly; Path=/; Max-Age=${7 * 24 * 60 * 60}; SameSite=Lax`);

        return res.status(201).json({
            success: true,
            user: {
                id: userId,
                username,
                email
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}