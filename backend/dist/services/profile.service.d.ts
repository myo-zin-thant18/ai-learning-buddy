import { UpdateLearnerProfile, LearnerProfile } from '../models/learnerProfile.js';
export declare class ProfileService {
    /**
     * Get user's profile
     */
    static getUserProfile(userId: string): Promise<LearnerProfile | null>;
    /**
     * Create or update user's profile
     */
    static createOrUpdateProfile(userId: string, profileData: UpdateLearnerProfile): Promise<LearnerProfile>;
    /**
     * Update user's profile
     */
    static updateProfile(userId: string, updates: UpdateLearnerProfile): Promise<LearnerProfile | null>;
    /**
     * Delete user's profile
     */
    static deleteProfile(userId: string): Promise<boolean>;
    /**
     * Check if user has a profile
     */
    static hasProfile(userId: string): Promise<boolean>;
    /**
     * Validate profile completeness for matching
     */
    static validateProfileForMatching(profile: LearnerProfile): {
        valid: boolean;
        missing: string[];
    };
    /**
     * Get profile summary for matching
     */
    static getProfileSummaryForMatching(profile: LearnerProfile): {
        user_id: string;
        target_languages: string[];
        level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
        goals: string;
        availability: Record<string, unknown> | undefined;
        timezone: string | undefined;
    };
}
//# sourceMappingURL=profile.service.d.ts.map