import { z } from 'zod';
import pool from '../db/pool.js';

// Zod schema for message types
const MessageTypeSchema = z.enum(['user', 'ai', 'system']);

// Zod schema for message status
const MessageStatusSchema = z.enum(['sent', 'delivered', 'processed', 'error']);

// Zod schema for creating chat message
export const CreateChatMessageSchema = z.object({
  session_id: z.string().uuid(),
  content: z.string().min(1).max(5000),
  type: MessageTypeSchema,
  metadata: z.record(z.unknown()).optional(),
});

// Zod schema for chat message response
export const ChatMessageSchema = CreateChatMessageSchema.extend({
  id: z.string().uuid(),
  status: MessageStatusSchema,
  ai_response: z.string().nullable(),
  corrections: z.array(z.record(z.unknown())).nullable(),
  created_at: z.date(),
  updated_at: z.date(),
});

// Zod schema for chat response (user message + AI response)
export const ChatResponseSchema = z.object({
  user_message: ChatMessageSchema,
  ai_response: z.string(),
  corrections: z.array(z.record(z.unknown())),
  session_id: z.string().uuid(),
});

export type CreateChatMessage = z.infer<typeof CreateChatMessageSchema>;
export type ChatMessage = z.infer<typeof ChatMessageSchema>;
export type ChatResponse = z.infer<typeof ChatResponseSchema>;

export class ChatMessageModel {
  /**
   * Create a new chat message
   */
  static async create(messageData: CreateChatMessage): Promise<ChatMessage> {
    const validatedData = CreateChatMessageSchema.parse(messageData);

    const query = `
      INSERT INTO chat_messages (
        session_id, 
        content, 
        type,
        metadata,
        status
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING 
        id, 
        session_id, 
        content, 
        type,
        metadata,
        status,
        ai_response,
        corrections,
        created_at, 
        updated_at
    `;

    const values = [
      validatedData.session_id,
      validatedData.content,
      validatedData.type,
      JSON.stringify(validatedData.metadata || {}),
      'sent',
    ];

    const result = await pool.query(query, values);
    const row = result.rows[0];

    return ChatMessageSchema.parse({
      ...row,
      metadata: row.metadata,
      corrections: row.corrections,
    });
  }

  /**
   * Find messages by session ID with pagination
   */
  static async findBySessionId(
    sessionId: string,
    options: { limit?: number; offset?: number; order?: 'asc' | 'desc' } = {}
  ): Promise<{ messages: ChatMessage[]; total: number }> {
    const { limit = 50, offset = 0, order = 'asc' } = options;

    // Count query
    const countQuery = 'SELECT COUNT(*) FROM chat_messages WHERE session_id = $1';
    const countResult = await pool.query(countQuery, [sessionId]);
    const total = parseInt(countResult.rows[0].count);

    // Data query
    const dataQuery = `
      SELECT 
        id, 
        session_id, 
        content, 
        type,
        metadata,
        status,
        ai_response,
        corrections,
        created_at, 
        updated_at
      FROM chat_messages 
      WHERE session_id = $1
      ORDER BY created_at ${order.toUpperCase()}
      LIMIT $2 OFFSET $3
    `;

    const dataResult = await pool.query(dataQuery, [sessionId, limit, offset]);

    const messages = dataResult.rows.map(row =>
      ChatMessageSchema.parse({
        ...row,
        metadata: row.metadata,
        corrections: row.corrections,
      })
    );

    return { messages, total };
  }

  /**
   * Find message by ID
   */
  static async findById(messageId: string): Promise<ChatMessage | null> {
    const query = `
      SELECT 
        id, 
        session_id, 
        content, 
        type,
        metadata,
        status,
        ai_response,
        corrections,
        created_at, 
        updated_at
      FROM chat_messages 
      WHERE id = $1
    `;

    const result = await pool.query(query, [messageId]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return ChatMessageSchema.parse({
      ...row,
      metadata: row.metadata,
      corrections: row.corrections,
    });
  }

  /**
   * Update message with AI response and corrections
   */
  static async updateWithAIResponse(
    messageId: string,
    aiResponse: string,
    corrections: Array<Record<string, unknown>> = []
  ): Promise<ChatMessage | null> {
    const query = `
      UPDATE chat_messages 
      SET 
        ai_response = $2,
        corrections = $3,
        status = 'processed',
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING 
        id, 
        session_id, 
        content, 
        type,
        metadata,
        status,
        ai_response,
        corrections,
        created_at, 
        updated_at
    `;

    const values = [messageId, aiResponse, JSON.stringify(corrections)];
    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return ChatMessageSchema.parse({
      ...row,
      metadata: row.metadata,
      corrections: row.corrections,
    });
  }

  /**
   * Update message status
   */
  static async updateStatus(messageId: string, status: string): Promise<ChatMessage | null> {
    const validatedStatus = MessageStatusSchema.parse(status);

    const query = `
      UPDATE chat_messages 
      SET 
        status = $2,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING 
        id, 
        session_id, 
        content, 
        type,
        metadata,
        status,
        ai_response,
        corrections,
        created_at, 
        updated_at
    `;

    const result = await pool.query(query, [messageId, validatedStatus]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return ChatMessageSchema.parse({
      ...row,
      metadata: row.metadata,
      corrections: row.corrections,
    });
  }

  /**
   * Delete message
   */
  static async delete(messageId: string): Promise<boolean> {
    const query = 'DELETE FROM chat_messages WHERE id = $1';
    const result = await pool.query(query, [messageId]);
    return (result.rowCount ?? 0) > 0;
  }

  /**
   * Delete all messages for a session
   */
  static async deleteBySessionId(sessionId: string): Promise<number> {
    const query = 'DELETE FROM chat_messages WHERE session_id = $1';
    const result = await pool.query(query, [sessionId]);
    return result.rowCount ?? 0;
  }

  /**
   * Get latest message in session
   */
  static async getLatestInSession(sessionId: string): Promise<ChatMessage | null> {
    const query = `
      SELECT 
        id, 
        session_id, 
        content, 
        type,
        metadata,
        status,
        ai_response,
        corrections,
        created_at, 
        updated_at
      FROM chat_messages 
      WHERE session_id = $1
      ORDER BY created_at DESC
      LIMIT 1
    `;

    const result = await pool.query(query, [sessionId]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return ChatMessageSchema.parse({
      ...row,
      metadata: row.metadata,
      corrections: row.corrections,
    });
  }

  /**
   * Create user message and simulate AI response
   * This is a convenience method for the chat endpoint
   */
  static async createWithAIResponse(messageData: CreateChatMessage): Promise<ChatResponse> {
    // Create the user message
    const userMessage = await this.create(messageData);

    // Simulate AI response processing
    // In a real implementation, this would call an AI service
    const aiResponse = await this.generateAIResponse(userMessage.content, messageData.session_id);
    const corrections = await this.generateCorrections(userMessage.content);

    // Update the message with AI response
    const updatedMessage = await this.updateWithAIResponse(userMessage.id, aiResponse, corrections);

    if (!updatedMessage) {
      throw new Error('Failed to update message with AI response');
    }

    return ChatResponseSchema.parse({
      user_message: updatedMessage,
      ai_response: aiResponse,
      corrections: corrections,
      session_id: messageData.session_id,
    });
  }

  /**
   * Generate AI response (mock implementation)
   * In production, this would integrate with an AI service
   */
  private static async generateAIResponse(userContent: string, sessionId: string): Promise<string> {
    // Mock AI response based on user input
    const responses = [
      "¡Muy bien! That's a great start. Let me help you with that.",
      "Excellent! I can see you're making progress. Let's continue...",
      'Interesante! Tell me more about that topic.',
      "Good effort! Here's a suggestion to improve...",
      "¡Perfecto! You're getting the hang of this.",
    ];

    // Simple mock logic - in production this would be much more sophisticated
    const responseIndex = userContent.length % responses.length;
    return responses[responseIndex] ?? responses[0] ?? "Hello! Let's practice together.";
  }

  /**
   * Generate corrections (mock implementation)
   * In production, this would use language analysis
   */
  private static async generateCorrections(
    userContent: string
  ): Promise<Array<Record<string, unknown>>> {
    // Mock corrections - in production this would analyze the actual text
    if (userContent.toLowerCase().includes('hola')) {
      return [
        {
          type: 'grammar',
          original: 'hola',
          corrected: '¡Hola!',
          explanation: "Don't forget the exclamation marks in Spanish greetings!",
        },
      ];
    }

    return [];
  }
}
