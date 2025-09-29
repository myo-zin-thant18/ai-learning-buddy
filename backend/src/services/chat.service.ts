import {
  ChatSessionModel,
  CreateChatSession,
  ChatSession,
  UpdateChatSession,
} from '../models/chatSession.js';
import { ChatMessageModel, CreateChatMessage, ChatResponse } from '../models/chatMessage.js';

export class ChatService {
  /**
   * Create a new chat session
   */
  static async createSession(
    userId: string,
    sessionData: Omit<CreateChatSession, 'user_id'>
  ): Promise<ChatSession> {
    const createData: CreateChatSession = {
      ...sessionData,
      user_id: userId,
    };

    return await ChatSessionModel.create(createData);
  }

  /**
   * Get chat session by ID (user must own the session)
   */
  static async getSession(sessionId: string, userId: string): Promise<ChatSession | null> {
    return await ChatSessionModel.findById(sessionId, userId);
  }

  /**
   * Get user's chat sessions with pagination
   */
  static async getUserSessions(
    userId: string,
    options: { limit?: number; offset?: number; status?: string } = {}
  ): Promise<{ sessions: ChatSession[]; total: number }> {
    return await ChatSessionModel.findByUserId(userId, options);
  }

  /**
   * Update chat session
   */
  static async updateSession(
    sessionId: string,
    userId: string,
    updates: UpdateChatSession
  ): Promise<ChatSession | null> {
    return await ChatSessionModel.update(sessionId, updates, userId);
  }

  /**
   * End a chat session
   */
  static async endSession(sessionId: string, userId: string): Promise<ChatSession | null> {
    return await ChatSessionModel.endSession(sessionId, userId);
  }

  /**
   * Delete a chat session
   */
  static async deleteSession(sessionId: string, userId: string): Promise<boolean> {
    return await ChatSessionModel.delete(sessionId, userId);
  }

  /**
   * Send a message in a chat session
   */
  static async sendMessage(
    sessionId: string,
    userId: string,
    content: string
  ): Promise<ChatResponse> {
    // Verify session exists and belongs to user
    const session = await ChatSessionModel.findById(sessionId, userId);
    if (!session) {
      throw new Error('Chat session not found');
    }

    // Check if session is active
    if (session.status !== 'active') {
      throw new Error('Chat session is not active');
    }

    // Create message data
    const messageData: CreateChatMessage = {
      session_id: sessionId,
      content: content.trim(),
      type: 'user',
    };

    // Create message with AI response
    const response = await ChatMessageModel.createWithAIResponse(messageData);

    // Increment message count in session
    await ChatSessionModel.incrementMessageCount(sessionId);

    return response;
  }

  /**
   * Get messages for a chat session with pagination
   */
  static async getMessages(
    sessionId: string,
    userId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<any[]> {
    // Verify session exists and belongs to user
    const session = await ChatSessionModel.findById(sessionId, userId);
    if (!session) {
      throw new Error('Chat session not found');
    }

    const offset = (page - 1) * limit;
    const result = await ChatMessageModel.findBySessionId(sessionId, {
      limit,
      offset,
      order: 'desc',
    });
    return result.messages;
  }

  /**
   * Get messages for a chat session
   */
  static async getSessionMessages(
    sessionId: string,
    userId: string,
    options: { limit?: number; offset?: number; order?: 'asc' | 'desc' } = {}
  ) {
    // Verify session exists and belongs to user
    const session = await ChatSessionModel.findById(sessionId, userId);
    if (!session) {
      throw new Error('Chat session not found');
    }

    return await ChatMessageModel.findBySessionId(sessionId, options);
  }

  /**
   * Get active sessions count for user
   */
  static async getActiveSessionsCount(userId: string): Promise<number> {
    return await ChatSessionModel.getActiveSessionsCount(userId);
  }

  /**
   * Validate session creation data
   */
  static validateSessionData(data: Omit<CreateChatSession, 'user_id'>): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!data.language || data.language.length !== 2) {
      errors.push('Language must be a valid 2-character ISO code');
    }

    if (!data.topic || data.topic.trim().length === 0) {
      errors.push('Topic is required');
    } else if (data.topic.length > 100) {
      errors.push('Topic must be 100 characters or less');
    }

    const validDifficulties = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    if (!data.difficulty || !validDifficulties.includes(data.difficulty)) {
      errors.push('Difficulty must be a valid CEFR level (A1, A2, B1, B2, C1, C2)');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate message content
   */
  static validateMessage(content: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!content || content.trim().length === 0) {
      errors.push('Message content cannot be empty');
    } else if (content.length > 5000) {
      errors.push('Message content must be 5000 characters or less');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Get session statistics
   */
  static async getSessionStats(sessionId: string, userId: string) {
    const session = await ChatSessionModel.findById(sessionId, userId);
    if (!session) {
      throw new Error('Chat session not found');
    }

    const { messages, total } = await ChatMessageModel.findBySessionId(sessionId, { limit: 1000 });

    const userMessages = messages.filter(m => m.type === 'user');
    const aiMessages = messages.filter(m => m.type === 'ai');

    const totalCorrections = messages.reduce((count, message) => {
      return count + (message.corrections?.length || 0);
    }, 0);

    const avgMessageLength =
      userMessages.length > 0
        ? userMessages.reduce((sum, msg) => sum + msg.content.length, 0) / userMessages.length
        : 0;

    const duration =
      session.ended_at && session.started_at
        ? new Date(session.ended_at).getTime() - new Date(session.started_at).getTime()
        : new Date().getTime() - new Date(session.started_at).getTime();

    return {
      session_id: sessionId,
      total_messages: total,
      user_messages: userMessages.length,
      ai_messages: aiMessages.length,
      total_corrections: totalCorrections,
      avg_message_length: Math.round(avgMessageLength),
      duration_ms: duration,
      status: session.status,
      language: session.language,
      difficulty: session.difficulty,
      topic: session.topic,
    };
  }
}
