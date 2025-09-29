import { z } from 'zod';
import pool from '../db/pool.js';

// Zod schema for chat session status
const ChatSessionStatusSchema = z.enum(['active', 'completed', 'abandoned']);

// Zod schema for CEFR levels
const CEFRLevelSchema = z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);

// Zod schema for creating chat session
export const CreateChatSessionSchema = z.object({
  user_id: z.string().uuid(),
  language: z.string().length(2), // ISO 639-1 code
  topic: z.string().min(1).max(100),
  difficulty: CEFRLevelSchema,
  context: z.record(z.unknown()).optional(),
});

// Zod schema for updating chat session
export const UpdateChatSessionSchema = z.object({
  status: ChatSessionStatusSchema.optional(),
  context: z.record(z.unknown()).optional(),
  ended_at: z.date().optional(),
});

// Zod schema for chat session response
export const ChatSessionSchema = CreateChatSessionSchema.extend({
  id: z.string().uuid(),
  status: ChatSessionStatusSchema,
  message_count: z.number().int().min(0),
  started_at: z.date(),
  ended_at: z.date().nullable(),
  created_at: z.date(),
  updated_at: z.date(),
});

export type CreateChatSession = z.infer<typeof CreateChatSessionSchema>;
export type UpdateChatSession = z.infer<typeof UpdateChatSessionSchema>;
export type ChatSession = z.infer<typeof ChatSessionSchema>;

export class ChatSessionModel {
  /**
   * Create a new chat session
   */
  static async create(sessionData: CreateChatSession): Promise<ChatSession> {
    const validatedData = CreateChatSessionSchema.parse(sessionData);

    const query = `
      INSERT INTO chat_sessions (
        user_id, 
        language, 
        topic, 
        difficulty, 
        context,
        status,
        started_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
      RETURNING 
        id, 
        user_id, 
        language, 
        topic, 
        difficulty, 
        context,
        status,
        message_count,
        started_at,
        ended_at,
        created_at, 
        updated_at
    `;

    const values = [
      validatedData.user_id,
      validatedData.language,
      validatedData.topic,
      validatedData.difficulty,
      JSON.stringify(validatedData.context || {}),
      'active',
    ];

    const result = await pool.query(query, values);
    const row = result.rows[0];

    return ChatSessionSchema.parse({
      ...row,
      context: row.context, // JSONB already returns parsed object
    });
  }

  /**
   * Find chat session by ID
   */
  static async findById(sessionId: string, userId?: string): Promise<ChatSession | null> {
    const query = userId
      ? `
        SELECT 
          id, 
          user_id, 
          language, 
          topic, 
          difficulty, 
          context,
          status,
          message_count,
          started_at,
          ended_at,
          created_at, 
          updated_at
        FROM chat_sessions 
        WHERE id = $1 AND user_id = $2
      `
      : `
        SELECT 
          id, 
          user_id, 
          language, 
          topic, 
          difficulty, 
          context,
          status,
          message_count,
          started_at,
          ended_at,
          created_at, 
          updated_at
        FROM chat_sessions 
        WHERE id = $1
      `;

    const values = userId ? [sessionId, userId] : [sessionId];
    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return ChatSessionSchema.parse({
      ...row,
      context: row.context,
    });
  }

  /**
   * Find chat sessions by user ID with pagination
   */
  static async findByUserId(
    userId: string,
    options: { limit?: number; offset?: number; status?: string } = {}
  ): Promise<{ sessions: ChatSession[]; total: number }> {
    const { limit = 20, offset = 0, status } = options;

    // Count query
    const countQuery = status
      ? 'SELECT COUNT(*) FROM chat_sessions WHERE user_id = $1 AND status = $2'
      : 'SELECT COUNT(*) FROM chat_sessions WHERE user_id = $1';

    const countValues = status ? [userId, status] : [userId];
    const countResult = await pool.query(countQuery, countValues);
    const total = parseInt(countResult.rows[0].count);

    // Data query
    const dataQuery = status
      ? `
        SELECT 
          id, 
          user_id, 
          language, 
          topic, 
          difficulty, 
          context,
          status,
          message_count,
          started_at,
          ended_at,
          created_at, 
          updated_at
        FROM chat_sessions 
        WHERE user_id = $1 AND status = $2
        ORDER BY started_at DESC
        LIMIT $3 OFFSET $4
      `
      : `
        SELECT 
          id, 
          user_id, 
          language, 
          topic, 
          difficulty, 
          context,
          status,
          message_count,
          started_at,
          ended_at,
          created_at, 
          updated_at
        FROM chat_sessions 
        WHERE user_id = $1
        ORDER BY started_at DESC
        LIMIT $2 OFFSET $3
      `;

    const dataValues = status ? [userId, status, limit, offset] : [userId, limit, offset];
    const dataResult = await pool.query(dataQuery, dataValues);

    const sessions = dataResult.rows.map(row =>
      ChatSessionSchema.parse({
        ...row,
        context: row.context,
      })
    );

    return { sessions, total };
  }

  /**
   * Update chat session
   */
  static async update(
    sessionId: string,
    updates: UpdateChatSession,
    userId?: string
  ): Promise<ChatSession | null> {
    const validatedUpdates = UpdateChatSessionSchema.parse(updates);

    // Build dynamic query based on provided fields
    const setClause: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (validatedUpdates.status) {
      setClause.push(`status = $${paramIndex}`);
      values.push(validatedUpdates.status);
      paramIndex++;
    }

    if (validatedUpdates.context !== undefined) {
      setClause.push(`context = $${paramIndex}`);
      values.push(JSON.stringify(validatedUpdates.context));
      paramIndex++;
    }

    if (validatedUpdates.ended_at) {
      setClause.push(`ended_at = $${paramIndex}`);
      values.push(validatedUpdates.ended_at);
      paramIndex++;
    }

    if (setClause.length === 0) {
      // No updates provided, return existing session
      return this.findById(sessionId, userId);
    }

    setClause.push(`updated_at = CURRENT_TIMESTAMP`);

    const whereClause = userId
      ? `WHERE id = $${paramIndex} AND user_id = $${paramIndex + 1}`
      : `WHERE id = $${paramIndex}`;

    values.push(sessionId);
    if (userId) {
      values.push(userId);
    }

    const query = `
      UPDATE chat_sessions 
      SET ${setClause.join(', ')}
      ${whereClause}
      RETURNING 
        id, 
        user_id, 
        language, 
        topic, 
        difficulty, 
        context,
        status,
        message_count,
        started_at,
        ended_at,
        created_at, 
        updated_at
    `;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return ChatSessionSchema.parse({
      ...row,
      context: row.context,
    });
  }

  /**
   * Delete chat session
   */
  static async delete(sessionId: string, userId?: string): Promise<boolean> {
    const query = userId
      ? 'DELETE FROM chat_sessions WHERE id = $1 AND user_id = $2'
      : 'DELETE FROM chat_sessions WHERE id = $1';

    const values = userId ? [sessionId, userId] : [sessionId];
    const result = await pool.query(query, values);
    return (result.rowCount ?? 0) > 0;
  }

  /**
   * Increment message count for session
   */
  static async incrementMessageCount(sessionId: string): Promise<void> {
    const query = `
      UPDATE chat_sessions 
      SET 
        message_count = message_count + 1,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
    `;

    await pool.query(query, [sessionId]);
  }

  /**
   * Get active sessions count for user
   */
  static async getActiveSessionsCount(userId: string): Promise<number> {
    const query = `
      SELECT COUNT(*) 
      FROM chat_sessions 
      WHERE user_id = $1 AND status = 'active'
    `;

    const result = await pool.query(query, [userId]);
    return parseInt(result.rows[0].count);
  }

  /**
   * End session (mark as completed)
   */
  static async endSession(sessionId: string, userId?: string): Promise<ChatSession | null> {
    return this.update(
      sessionId,
      {
        status: 'completed',
        ended_at: new Date(),
      },
      userId
    );
  }
}
