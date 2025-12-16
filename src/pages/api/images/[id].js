import { getImageById } from '../../../lib/models/image.js';

export default async function handler(req, res) {
    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { id } = req.query;

        if (!id) {
            return res.status(400).json({ error: 'Image ID is required' });
        }

        const image = await getImageById(parseInt(id));

        if (!image) {
            return res.status(404).json({ error: 'Image not found' });
        }

        // Set appropriate headers
        res.setHeader('Content-Type', image.image_type);
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');

        // Send the image buffer
        return res.send(image.image_data);
    } catch (error) {
        console.error('Get image error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}