import { z } from 'zod';
export declare const CreateChatSessionSchema: z.ZodObject<{
    user_id: z.ZodString;
    language: z.ZodString;
    topic: z.ZodString;
    difficulty: z.ZodEnum<["A1", "A2", "B1", "B2", "C1", "C2"]>;
    context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    user_id: string;
    language: string;
    topic: string;
    difficulty: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    context?: Record<string, unknown> | undefined;
}, {
    user_id: string;
    language: string;
    topic: string;
    difficulty: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    context?: Record<string, unknown> | undefined;
}>;
export declare const UpdateChatSessionSchema: z.ZodObject<{
    status: z.ZodOptional<z.ZodEnum<["active", "completed", "abandoned"]>>;
    context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    ended_at: z.ZodOptional<z.ZodDate>;
}, "strip", z.ZodTypeAny, {
    status?: "active" | "completed" | "abandoned" | undefined;
    context?: Record<string, unknown> | undefined;
    ended_at?: Date | undefined;
}, {
    status?: "active" | "completed" | "abandoned" | undefined;
    context?: Record<string, unknown> | undefined;
    ended_at?: Date | undefined;
}>;
export declare const ChatSessionSchema: z.ZodObject<{
    user_id: z.ZodString;
    language: z.ZodString;
    topic: z.ZodString;
    difficulty: z.ZodEnum<["A1", "A2", "B1", "B2", "C1", "C2"]>;
    context: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
} & {
    id: z.ZodString;
    status: z.ZodEnum<["active", "completed", "abandoned"]>;
    message_count: z.ZodNumber;
    started_at: z.ZodDate;
    ended_at: z.ZodNullable<z.ZodDate>;
    created_at: z.ZodDate;
    updated_at: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    status: "active" | "completed" | "abandoned";
    id: string;
    created_at: Date;
    updated_at: Date;
    user_id: string;
    language: string;
    topic: string;
    difficulty: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    ended_at: Date | null;
    message_count: number;
    started_at: Date;
    context?: Record<string, unknown> | undefined;
}, {
    status: "active" | "completed" | "abandoned";
    id: string;
    created_at: Date;
    updated_at: Date;
    user_id: string;
    language: string;
    topic: string;
    difficulty: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    ended_at: Date | null;
    message_count: number;
    started_at: Date;
    context?: Record<string, unknown> | undefined;
}>;
export type CreateChatSession = z.infer<typeof CreateChatSessionSchema>;
export type UpdateChatSession = z.infer<typeof UpdateChatSessionSchema>;
export type ChatSession = z.infer<typeof ChatSessionSchema>;
export declare class ChatSessionModel {
    /**
     * Create a new chat session
     */
    static create(sessionData: CreateChatSession): Promise<ChatSession>;
    /**
     * Find chat session by ID
     */
    static findById(sessionId: string, userId?: string): Promise<ChatSession | null>;
    /**
     * Find chat sessions by user ID with pagination
     */
    static findByUserId(userId: string, options?: {
        limit?: number;
        offset?: number;
        status?: string;
    }): Promise<{
        sessions: ChatSession[];
        total: number;
    }>;
    /**
     * Update chat session
     */
    static update(sessionId: string, updates: UpdateChatSession, userId?: string): Promise<ChatSession | null>;
    /**
     * Delete chat session
     */
    static delete(sessionId: string, userId?: string): Promise<boolean>;
    /**
     * Increment message count for session
     */
    static incrementMessageCount(sessionId: string): Promise<void>;
    /**
     * Get active sessions count for user
     */
    static getActiveSessionsCount(userId: string): Promise<number>;
    /**
     * End session (mark as completed)
     */
    static endSession(sessionId: string, userId?: string): Promise<ChatSession | null>;
}
//# sourceMappingURL=chatSession.d.ts.map