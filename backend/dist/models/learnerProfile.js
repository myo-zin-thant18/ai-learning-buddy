import { z } from 'zod';
import pool from '../db/pool.js';
// Zod schema for CEFR levels
const CEFRLevelSchema = z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
// Zod schema for creating learner profile
export const CreateLearnerProfileSchema = z.object({
    user_id: z.string().uuid(),
    target_languages: z.array(z.string().length(2)), // ISO 639-1 codes
    level: CEFRLevelSchema,
    goals: z.string().min(1).max(500),
    preferences: z.record(z.unknown()).optional(),
    availability: z.record(z.unknown()).optional(),
    timezone: z.string().optional(),
});
// Zod schema for updating learner profile
export const UpdateLearnerProfileSchema = z.object({
    target_languages: z.array(z.string().length(2)).optional(),
    level: CEFRLevelSchema.optional(),
    goals: z.string().min(1).max(500).optional(),
    preferences: z.record(z.unknown()).optional(),
    availability: z.record(z.unknown()).optional(),
    timezone: z.string().optional(),
});
// Zod schema for learner profile response
export const LearnerProfileSchema = CreateLearnerProfileSchema.extend({
    id: z.string().uuid(),
    created_at: z.date(),
    updated_at: z.date(),
});
export class LearnerProfileModel {
    /**
     * Create a new learner profile
     */
    static async create(profileData) {
        const validatedData = CreateLearnerProfileSchema.parse(profileData);
        const query = `
      INSERT INTO learner_profiles (
        user_id, 
        target_languages, 
        current_level, 
        learning_goals, 
        preferences, 
        availability
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING 
        id, 
        user_id, 
        target_languages, 
        current_level as level, 
        learning_goals as goals, 
        preferences, 
        availability,
        created_at, 
        updated_at
    `;
        const values = [
            validatedData.user_id,
            JSON.stringify(validatedData.target_languages),
            validatedData.level,
            validatedData.goals,
            JSON.stringify(validatedData.preferences || {}),
            JSON.stringify(validatedData.availability || {}),
        ];
        const result = await pool.query(query, values);
        const row = result.rows[0];
        return LearnerProfileSchema.parse({
            ...row,
            target_languages: row.target_languages,
            preferences: row.preferences,
            availability: row.availability,
        });
    }
    /**
     * Find learner profile by user ID
     */
    static async findByUserId(userId) {
        const query = `
      SELECT 
        id, 
        user_id, 
        target_languages, 
        current_level as level, 
        learning_goals as goals, 
        preferences, 
        availability, 
        created_at, 
        updated_at
      FROM learner_profiles 
      WHERE user_id = $1
    `;
        const result = await pool.query(query, [userId]);
        if (result.rows.length === 0) {
            return null;
        }
        const row = result.rows[0];
        return LearnerProfileSchema.parse({
            ...row,
            target_languages: row.target_languages,
            preferences: row.preferences,
            availability: row.availability,
        });
    }
    /**
     * Update learner profile
     */
    static async update(userId, updates) {
        const validatedUpdates = UpdateLearnerProfileSchema.parse(updates);
        // Build dynamic query based on provided fields
        const setClause = [];
        const values = [];
        let paramIndex = 1;
        if (validatedUpdates.target_languages) {
            setClause.push(`target_languages = $${paramIndex}`);
            values.push(JSON.stringify(validatedUpdates.target_languages));
            paramIndex++;
        }
        if (validatedUpdates.level) {
            setClause.push(`current_level = $${paramIndex}`);
            values.push(validatedUpdates.level);
            paramIndex++;
        }
        if (validatedUpdates.goals) {
            setClause.push(`learning_goals = $${paramIndex}`);
            values.push(validatedUpdates.goals);
            paramIndex++;
        }
        if (validatedUpdates.preferences !== undefined) {
            setClause.push(`preferences = $${paramIndex}`);
            values.push(JSON.stringify(validatedUpdates.preferences));
            paramIndex++;
        }
        if (validatedUpdates.availability !== undefined) {
            setClause.push(`availability = $${paramIndex}`);
            values.push(JSON.stringify(validatedUpdates.availability));
            paramIndex++;
        }
        if (setClause.length === 0) {
            // No updates provided, return existing profile
            return this.findByUserId(userId);
        }
        setClause.push(`updated_at = CURRENT_TIMESTAMP`);
        values.push(userId);
        const query = `
      UPDATE learner_profiles 
      SET ${setClause.join(', ')}
      WHERE user_id = $${paramIndex}
      RETURNING 
        id, 
        user_id, 
        target_languages, 
        current_level as level, 
        learning_goals as goals, 
        preferences, 
        availability, 
        created_at, 
        updated_at
    `;
        const result = await pool.query(query, values);
        if (result.rows.length === 0) {
            return null;
        }
        const row = result.rows[0];
        return LearnerProfileSchema.parse({
            ...row,
            target_languages: row.target_languages,
            preferences: row.preferences,
            availability: row.availability,
        });
    }
    /**
     * Delete learner profile
     */
    static async delete(userId) {
        const query = 'DELETE FROM learner_profiles WHERE user_id = $1';
        const result = await pool.query(query, [userId]);
        return (result.rowCount || 0) > 0;
    }
    /**
     * Check if learner profile exists for user
     */
    static async existsForUser(userId) {
        const query = 'SELECT 1 FROM learner_profiles WHERE user_id = $1 LIMIT 1';
        const result = await pool.query(query, [userId]);
        return result.rows.length > 0;
    }
}
//# sourceMappingURL=learnerProfile.js.map