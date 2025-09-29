import { Router } from 'express';
import { ProfileService } from '../services/profile.service.js';
import { UpdateLearnerProfileSchema } from '../models/learnerProfile.js';
import { authenticateToken } from '../middleware/auth.js';
const router = Router();
// Apply authentication to all profile routes
router.use(authenticateToken);
/**
 * GET /me/profile
 * Get user's profile
 */
router.get('/me/profile', async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const profile = await ProfileService.getUserProfile(userId);
        if (!profile) {
            res.status(404).json({
                error: 'Profile not found',
                message: 'No profile exists for this user. Please create one first.',
            });
            return;
        }
        res.json(profile);
    }
    catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch profile',
        });
    }
});
/**
 * PUT /me/profile
 * Create or update user's profile
 */
router.put('/me/profile', async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        // Validate request body
        const validation = UpdateLearnerProfileSchema.safeParse(req.body);
        if (!validation.success) {
            res.status(400).json({
                error: 'Validation Error',
                message: 'Invalid profile data',
                details: validation.error.errors,
            });
            return;
        }
        const profileData = validation.data;
        const profile = await ProfileService.createOrUpdateProfile(userId, profileData);
        res.json(profile);
    }
    catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to update profile',
        });
    }
});
/**
 * DELETE /me/profile
 * Delete user's profile
 */
router.delete('/me/profile', async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const deleted = await ProfileService.deleteProfile(userId);
        if (!deleted) {
            res.status(404).json({
                error: 'Profile not found',
                message: 'No profile exists for this user',
            });
            return;
        }
        res.json({
            message: 'Profile deleted successfully',
        });
    }
    catch (error) {
        console.error('Error deleting profile:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to delete profile',
        });
    }
});
export default router;
//# sourceMappingURL=profile.routes.js.map