import { z } from 'zod';
export declare const CreateLearnerProfileSchema: z.ZodObject<{
    user_id: z.ZodString;
    target_languages: z.ZodArray<z.ZodString, "many">;
    level: z.ZodEnum<["A1", "A2", "B1", "B2", "C1", "C2"]>;
    goals: z.ZodString;
    preferences: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    availability: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    timezone: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    user_id: string;
    target_languages: string[];
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    goals: string;
    preferences?: Record<string, unknown> | undefined;
    availability?: Record<string, unknown> | undefined;
    timezone?: string | undefined;
}, {
    user_id: string;
    target_languages: string[];
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    goals: string;
    preferences?: Record<string, unknown> | undefined;
    availability?: Record<string, unknown> | undefined;
    timezone?: string | undefined;
}>;
export declare const UpdateLearnerProfileSchema: z.ZodObject<{
    target_languages: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    level: z.ZodOptional<z.ZodEnum<["A1", "A2", "B1", "B2", "C1", "C2"]>>;
    goals: z.ZodOptional<z.ZodString>;
    preferences: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    availability: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    timezone: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    target_languages?: string[] | undefined;
    level?: "A1" | "A2" | "B1" | "B2" | "C1" | "C2" | undefined;
    goals?: string | undefined;
    preferences?: Record<string, unknown> | undefined;
    availability?: Record<string, unknown> | undefined;
    timezone?: string | undefined;
}, {
    target_languages?: string[] | undefined;
    level?: "A1" | "A2" | "B1" | "B2" | "C1" | "C2" | undefined;
    goals?: string | undefined;
    preferences?: Record<string, unknown> | undefined;
    availability?: Record<string, unknown> | undefined;
    timezone?: string | undefined;
}>;
export declare const LearnerProfileSchema: z.ZodObject<{
    user_id: z.ZodString;
    target_languages: z.ZodArray<z.ZodString, "many">;
    level: z.ZodEnum<["A1", "A2", "B1", "B2", "C1", "C2"]>;
    goals: z.ZodString;
    preferences: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    availability: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    timezone: z.ZodOptional<z.ZodString>;
} & {
    id: z.ZodString;
    created_at: z.ZodDate;
    updated_at: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    id: string;
    created_at: Date;
    updated_at: Date;
    user_id: string;
    target_languages: string[];
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    goals: string;
    preferences?: Record<string, unknown> | undefined;
    availability?: Record<string, unknown> | undefined;
    timezone?: string | undefined;
}, {
    id: string;
    created_at: Date;
    updated_at: Date;
    user_id: string;
    target_languages: string[];
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    goals: string;
    preferences?: Record<string, unknown> | undefined;
    availability?: Record<string, unknown> | undefined;
    timezone?: string | undefined;
}>;
export type CreateLearnerProfile = z.infer<typeof CreateLearnerProfileSchema>;
export type UpdateLearnerProfile = z.infer<typeof UpdateLearnerProfileSchema>;
export type LearnerProfile = z.infer<typeof LearnerProfileSchema>;
export declare class LearnerProfileModel {
    /**
     * Create a new learner profile
     */
    static create(profileData: CreateLearnerProfile): Promise<LearnerProfile>;
    /**
     * Find learner profile by user ID
     */
    static findByUserId(userId: string): Promise<LearnerProfile | null>;
    /**
     * Update learner profile
     */
    static update(userId: string, updates: UpdateLearnerProfile): Promise<LearnerProfile | null>;
    /**
     * Delete learner profile
     */
    static delete(userId: string): Promise<boolean>;
    /**
     * Check if learner profile exists for user
     */
    static existsForUser(userId: string): Promise<boolean>;
}
//# sourceMappingURL=learnerProfile.d.ts.map