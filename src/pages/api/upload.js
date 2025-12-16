import multer from 'multer';
import { saveImage } from '../../lib/models/image.js';
import { getRecipeById } from '../../lib/models/recipe.js';
import { requireAuth } from '../../middleware/authMiddleware.js';

// Configure multer to store files in memory
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        // Accept only image files
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'));
        }
    }
});

// Disable Next.js body parsing for this route
export const config = {
    api: {
        bodyParser: false,
    },
};

// Helper to run multer middleware
function runMiddleware(req, res, fn) {
    return new Promise((resolve, reject) => {
        fn(req, res, (result) => {
            if (result instanceof Error) {
                return reject(result);
            }
            return resolve(result);
        });
    });
}

async function uploadHandler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        // Run multer middleware
        await runMiddleware(req, res, upload.single('image'));

        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        const { recipeId, isPrimary } = req.body;

        if (!recipeId) {
            return res.status(400).json({ error: 'Recipe ID is required' });
        }

        // Verify recipe exists and user owns it
        const recipe = await getRecipeById(parseInt(recipeId));

        if (!recipe) {
            return res.status(404).json({ error: 'Recipe not found' });
        }

        if (recipe.user_id !== req.user.id) {
            return res.status(403).json({ error: 'You can only upload images to your own recipes' });
        }

        // Save image to database
        const imageId = await saveImage(
            parseInt(recipeId),
            req.file.buffer,
            req.file.mimetype,
            isPrimary === 'true' || isPrimary === true
        );

        return res.status(201).json({
            success: true,
            imageId,
            message: 'Image uploaded successfully'
        });
    } catch (error) {
        console.error('Upload error:', error);
        return res.status(500).json({ error: error.message || 'Internal server error' });
    }
}

export default async function handler(req, res) {
    return requireAuth(req, res, uploadHandler);
}