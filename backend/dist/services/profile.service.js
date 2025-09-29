import { LearnerProfileModel, } from '../models/learnerProfile.js';
export class ProfileService {
    /**
     * Get user's profile
     */
    static async getUserProfile(userId) {
        return await LearnerProfileModel.findByUserId(userId);
    }
    /**
     * Create or update user's profile
     */
    static async createOrUpdateProfile(userId, profileData) {
        // Check if profile already exists
        const existingProfile = await LearnerProfileModel.findByUserId(userId);
        if (existingProfile) {
            // Update existing profile
            const updated = await LearnerProfileModel.update(userId, profileData);
            if (!updated) {
                throw new Error('Failed to update profile');
            }
            return updated;
        }
        else {
            // Create new profile
            const createData = {
                user_id: userId,
                target_languages: profileData.target_languages || ['en'],
                level: profileData.level || 'A1',
                goals: profileData.goals || 'General conversation practice',
                preferences: profileData.preferences || {},
                availability: profileData.availability || {},
                timezone: profileData.timezone || 'UTC',
            };
            return await LearnerProfileModel.create(createData);
        }
    }
    /**
     * Update user's profile
     */
    static async updateProfile(userId, updates) {
        return await LearnerProfileModel.update(userId, updates);
    }
    /**
     * Delete user's profile
     */
    static async deleteProfile(userId) {
        return await LearnerProfileModel.delete(userId);
    }
    /**
     * Check if user has a profile
     */
    static async hasProfile(userId) {
        return await LearnerProfileModel.existsForUser(userId);
    }
    /**
     * Validate profile completeness for matching
     */
    static validateProfileForMatching(profile) {
        const missing = [];
        if (!profile.target_languages || profile.target_languages.length === 0) {
            missing.push('target_languages');
        }
        if (!profile.level) {
            missing.push('level');
        }
        if (!profile.goals || profile.goals.trim().length === 0) {
            missing.push('goals');
        }
        return {
            valid: missing.length === 0,
            missing,
        };
    }
    /**
     * Get profile summary for matching
     */
    static getProfileSummaryForMatching(profile) {
        return {
            user_id: profile.user_id,
            target_languages: profile.target_languages,
            level: profile.level,
            goals: profile.goals,
            availability: profile.availability,
            timezone: profile.timezone,
        };
    }
}
//# sourceMappingURL=profile.service.js.map