import { z } from 'zod';
export declare const CreateChatMessageSchema: z.ZodObject<{
    session_id: z.ZodString;
    content: z.ZodString;
    type: z.ZodEnum<["user", "ai", "system"]>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    type: "user" | "ai" | "system";
    session_id: string;
    content: string;
    metadata?: Record<string, unknown> | undefined;
}, {
    type: "user" | "ai" | "system";
    session_id: string;
    content: string;
    metadata?: Record<string, unknown> | undefined;
}>;
export declare const ChatMessageSchema: z.ZodObject<{
    session_id: z.ZodString;
    content: z.ZodString;
    type: z.ZodEnum<["user", "ai", "system"]>;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
} & {
    id: z.ZodString;
    status: z.ZodEnum<["sent", "delivered", "processed", "error"]>;
    ai_response: z.ZodNullable<z.ZodString>;
    corrections: z.ZodNullable<z.ZodArray<z.ZodRecord<z.ZodString, z.ZodUnknown>, "many">>;
    created_at: z.ZodDate;
    updated_at: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    type: "user" | "ai" | "system";
    status: "error" | "sent" | "delivered" | "processed";
    id: string;
    created_at: Date;
    updated_at: Date;
    session_id: string;
    content: string;
    ai_response: string | null;
    corrections: Record<string, unknown>[] | null;
    metadata?: Record<string, unknown> | undefined;
}, {
    type: "user" | "ai" | "system";
    status: "error" | "sent" | "delivered" | "processed";
    id: string;
    created_at: Date;
    updated_at: Date;
    session_id: string;
    content: string;
    ai_response: string | null;
    corrections: Record<string, unknown>[] | null;
    metadata?: Record<string, unknown> | undefined;
}>;
export declare const ChatResponseSchema: z.ZodObject<{
    user_message: z.ZodObject<{
        session_id: z.ZodString;
        content: z.ZodString;
        type: z.ZodEnum<["user", "ai", "system"]>;
        metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    } & {
        id: z.ZodString;
        status: z.ZodEnum<["sent", "delivered", "processed", "error"]>;
        ai_response: z.ZodNullable<z.ZodString>;
        corrections: z.ZodNullable<z.ZodArray<z.ZodRecord<z.ZodString, z.ZodUnknown>, "many">>;
        created_at: z.ZodDate;
        updated_at: z.ZodDate;
    }, "strip", z.ZodTypeAny, {
        type: "user" | "ai" | "system";
        status: "error" | "sent" | "delivered" | "processed";
        id: string;
        created_at: Date;
        updated_at: Date;
        session_id: string;
        content: string;
        ai_response: string | null;
        corrections: Record<string, unknown>[] | null;
        metadata?: Record<string, unknown> | undefined;
    }, {
        type: "user" | "ai" | "system";
        status: "error" | "sent" | "delivered" | "processed";
        id: string;
        created_at: Date;
        updated_at: Date;
        session_id: string;
        content: string;
        ai_response: string | null;
        corrections: Record<string, unknown>[] | null;
        metadata?: Record<string, unknown> | undefined;
    }>;
    ai_response: z.ZodString;
    corrections: z.ZodArray<z.ZodRecord<z.ZodString, z.ZodUnknown>, "many">;
    session_id: z.ZodString;
}, "strip", z.ZodTypeAny, {
    session_id: string;
    ai_response: string;
    corrections: Record<string, unknown>[];
    user_message: {
        type: "user" | "ai" | "system";
        status: "error" | "sent" | "delivered" | "processed";
        id: string;
        created_at: Date;
        updated_at: Date;
        session_id: string;
        content: string;
        ai_response: string | null;
        corrections: Record<string, unknown>[] | null;
        metadata?: Record<string, unknown> | undefined;
    };
}, {
    session_id: string;
    ai_response: string;
    corrections: Record<string, unknown>[];
    user_message: {
        type: "user" | "ai" | "system";
        status: "error" | "sent" | "delivered" | "processed";
        id: string;
        created_at: Date;
        updated_at: Date;
        session_id: string;
        content: string;
        ai_response: string | null;
        corrections: Record<string, unknown>[] | null;
        metadata?: Record<string, unknown> | undefined;
    };
}>;
export type CreateChatMessage = z.infer<typeof CreateChatMessageSchema>;
export type ChatMessage = z.infer<typeof ChatMessageSchema>;
export type ChatResponse = z.infer<typeof ChatResponseSchema>;
export declare class ChatMessageModel {
    /**
     * Create a new chat message
     */
    static create(messageData: CreateChatMessage): Promise<ChatMessage>;
    /**
     * Find messages by session ID with pagination
     */
    static findBySessionId(sessionId: string, options?: {
        limit?: number;
        offset?: number;
        order?: 'asc' | 'desc';
    }): Promise<{
        messages: ChatMessage[];
        total: number;
    }>;
    /**
     * Find message by ID
     */
    static findById(messageId: string): Promise<ChatMessage | null>;
    /**
     * Update message with AI response and corrections
     */
    static updateWithAIResponse(messageId: string, aiResponse: string, corrections?: Array<Record<string, unknown>>): Promise<ChatMessage | null>;
    /**
     * Update message status
     */
    static updateStatus(messageId: string, status: string): Promise<ChatMessage | null>;
    /**
     * Delete message
     */
    static delete(messageId: string): Promise<boolean>;
    /**
     * Delete all messages for a session
     */
    static deleteBySessionId(sessionId: string): Promise<number>;
    /**
     * Get latest message in session
     */
    static getLatestInSession(sessionId: string): Promise<ChatMessage | null>;
    /**
     * Create user message and simulate AI response
     * This is a convenience method for the chat endpoint
     */
    static createWithAIResponse(messageData: CreateChatMessage): Promise<ChatResponse>;
    /**
     * Generate AI response (mock implementation)
     * In production, this would integrate with an AI service
     */
    private static generateAIResponse;
    /**
     * Generate corrections (mock implementation)
     * In production, this would use language analysis
     */
    private static generateCorrections;
}
//# sourceMappingURL=chatMessage.d.ts.map