import { CreateChatSession, ChatSession, UpdateChatSession } from '../models/chatSession.js';
import { ChatResponse } from '../models/chatMessage.js';
export declare class ChatService {
    /**
     * Create a new chat session
     */
    static createSession(userId: string, sessionData: Omit<CreateChatSession, 'user_id'>): Promise<ChatSession>;
    /**
     * Get chat session by ID (user must own the session)
     */
    static getSession(sessionId: string, userId: string): Promise<ChatSession | null>;
    /**
     * Get user's chat sessions with pagination
     */
    static getUserSessions(userId: string, options?: {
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
    static updateSession(sessionId: string, userId: string, updates: UpdateChatSession): Promise<ChatSession | null>;
    /**
     * End a chat session
     */
    static endSession(sessionId: string, userId: string): Promise<ChatSession | null>;
    /**
     * Delete a chat session
     */
    static deleteSession(sessionId: string, userId: string): Promise<boolean>;
    /**
     * Send a message in a chat session
     */
    static sendMessage(sessionId: string, userId: string, content: string): Promise<ChatResponse>;
    /**
     * Get messages for a chat session with pagination
     */
    static getMessages(sessionId: string, userId: string, page?: number, limit?: number): Promise<any[]>;
    /**
     * Get messages for a chat session
     */
    static getSessionMessages(sessionId: string, userId: string, options?: {
        limit?: number;
        offset?: number;
        order?: 'asc' | 'desc';
    }): Promise<{
        messages: import("../models/chatMessage.js").ChatMessage[];
        total: number;
    }>;
    /**
     * Get active sessions count for user
     */
    static getActiveSessionsCount(userId: string): Promise<number>;
    /**
     * Validate session creation data
     */
    static validateSessionData(data: Omit<CreateChatSession, 'user_id'>): {
        valid: boolean;
        errors: string[];
    };
    /**
     * Validate message content
     */
    static validateMessage(content: string): {
        valid: boolean;
        errors: string[];
    };
    /**
     * Get session statistics
     */
    static getSessionStats(sessionId: string, userId: string): Promise<{
        session_id: string;
        total_messages: number;
        user_messages: number;
        ai_messages: number;
        total_corrections: number;
        avg_message_length: number;
        duration_ms: number;
        status: "active" | "completed" | "abandoned";
        language: string;
        difficulty: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
        topic: string;
    }>;
}
//# sourceMappingURL=chat.service.d.ts.map