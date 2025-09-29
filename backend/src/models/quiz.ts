import { z } from 'zod';
import pool from '../db/pool.js';
import { randomUUID } from 'crypto';

// Type definitions
export const CEFRLevel = z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
export const QuizStatus = z.enum(['generated', 'in_progress', 'completed']);

export const QuizQuestion = z.object({
  id: z.string(),
  type: z.enum(['multiple_choice', 'fill_blank', 'translation', 'listening']),
  question: z.string(),
  options: z.array(z.string()).optional(), // For multiple choice
  correct_answer: z.string(),
  explanation: z.string().optional(),
  difficulty: z.number().min(1).max(5),
  points: z.number().default(1),
  audio_url: z.string().url().optional(), // For listening questions
});

export const Quiz = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  language: z.string().max(5),
  level: CEFRLevel,
  topic: z.string().max(100),
  questions: z.array(QuizQuestion),
  total_questions: z.number().int().positive(),
  difficulty_score: z.number().optional(),
  estimated_duration: z.number().int().optional(),
  status: QuizStatus.default('generated'),
  created_at: z.date(),
  updated_at: z.date(),
});

export const CreateQuizData = z.object({
  user_id: z.string().uuid(),
  language: z.string().max(5),
  level: CEFRLevel,
  topic: z.string().max(100),
  questions: z.array(QuizQuestion),
});

export const QuizGenerationParams = z.object({
  language: z.string().max(5),
  level: CEFRLevel,
  topic: z.string().max(100),
  question_count: z.number().int().positive().default(10),
});

export type Quiz = z.infer<typeof Quiz>;
export type CreateQuizData = z.infer<typeof CreateQuizData>;
export type QuizQuestion = z.infer<typeof QuizQuestion>;
export type QuizGenerationParams = z.infer<typeof QuizGenerationParams>;
export type CEFRLevel = z.infer<typeof CEFRLevel>;
export type QuizStatus = z.infer<typeof QuizStatus>;

export class QuizModel {
  /**
   * Create a new quiz
   */
  static async create(data: CreateQuizData): Promise<Quiz> {
    const id = randomUUID();
    const totalQuestions = data.questions.length;
    const difficultyScore =
      data.questions.reduce((sum, q) => sum + q.difficulty, 0) / totalQuestions;
    const estimatedDuration = totalQuestions * 60; // 1 minute per question

    const query = `
      INSERT INTO quizzes (
        id, user_id, language, level, topic, questions, 
        total_questions, difficulty_score, estimated_duration, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;

    const values = [
      id,
      data.user_id,
      data.language,
      data.level,
      data.topic,
      JSON.stringify(data.questions),
      totalQuestions,
      difficultyScore,
      estimatedDuration,
      'generated',
    ];

    const result = await pool.query(query, values);
    const quiz = result.rows[0];

    return {
      ...quiz,
      questions: quiz.questions,
      created_at: new Date(quiz.created_at),
      updated_at: new Date(quiz.updated_at),
    };
  }

  /**
   * Find quiz by ID
   */
  static async findById(id: string): Promise<Quiz | null> {
    const query = 'SELECT * FROM quizzes WHERE id = $1';
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return null;
    }

    const quiz = result.rows[0];
    return {
      ...quiz,
      questions: quiz.questions,
      created_at: new Date(quiz.created_at),
      updated_at: new Date(quiz.updated_at),
    };
  }

  /**
   * Find quizzes by user ID
   */
  static async findByUserId(
    userId: string,
    options: {
      limit?: number;
      offset?: number;
      language?: string;
      level?: CEFRLevel;
      topic?: string;
      status?: QuizStatus;
    } = {}
  ): Promise<Quiz[]> {
    let query = `
      SELECT * FROM quizzes 
      WHERE user_id = $1
    `;
    const values: any[] = [userId];
    let paramIndex = 2;

    // Add filters
    if (options.language) {
      query += ` AND language = $${paramIndex++}`;
      values.push(options.language);
    }
    if (options.level) {
      query += ` AND level = $${paramIndex++}`;
      values.push(options.level);
    }
    if (options.topic) {
      query += ` AND topic = $${paramIndex++}`;
      values.push(options.topic);
    }
    if (options.status) {
      query += ` AND status = $${paramIndex++}`;
      values.push(options.status);
    }

    query += ` ORDER BY created_at DESC`;

    // Add pagination
    if (options.limit) {
      query += ` LIMIT $${paramIndex++}`;
      values.push(options.limit);
    }
    if (options.offset) {
      query += ` OFFSET $${paramIndex++}`;
      values.push(options.offset);
    }

    const result = await pool.query(query, values);

    return result.rows.map(quiz => ({
      ...quiz,
      questions: quiz.questions,
      created_at: new Date(quiz.created_at),
      updated_at: new Date(quiz.updated_at),
    }));
  }

  /**
   * Update quiz status
   */
  static async updateStatus(id: string, status: QuizStatus): Promise<Quiz | null> {
    const query = `
      UPDATE quizzes 
      SET status = $1, updated_at = now()
      WHERE id = $2
      RETURNING *
    `;

    const result = await pool.query(query, [status, id]);

    if (result.rows.length === 0) {
      return null;
    }

    const quiz = result.rows[0];
    return {
      ...quiz,
      questions: quiz.questions,
      created_at: new Date(quiz.created_at),
      updated_at: new Date(quiz.updated_at),
    };
  }

  /**
   * Delete a quiz
   */
  static async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM quizzes WHERE id = $1';
    const result = await pool.query(query, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  /**
   * Generate quiz questions (mock implementation)
   * In production, this would integrate with AI service or question bank
   */
  static generateQuestions(params: QuizGenerationParams): QuizQuestion[] {
    const { language, level, topic, question_count } = params;
    const questions: QuizQuestion[] = [];

    // Mock question generation based on parameters
    for (let i = 1; i <= question_count; i++) {
      const difficulty = this.getDifficultyForLevel(level);

      questions.push({
        id: `q${i}`,
        type: 'multiple_choice',
        question: `Mock ${language} question ${i} about ${topic} (${level} level)`,
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correct_answer: 'A', // Mock correct answer
        explanation: `This is the correct answer because... (${level} explanation)`,
        difficulty,
        points: 1,
      });
    }

    return questions;
  }

  /**
   * Get difficulty range for CEFR level
   */
  private static getDifficultyForLevel(level: CEFRLevel): number {
    const difficultyMap: Record<CEFRLevel, number> = {
      A1: 1,
      A2: 2,
      B1: 3,
      B2: 4,
      C1: 5,
      C2: 5,
    };
    return difficultyMap[level];
  }

  /**
   * Validate quiz data
   */
  static validate(data: any): CreateQuizData {
    return CreateQuizData.parse(data);
  }

  /**
   * Validate quiz generation parameters
   */
  static validateGenerationParams(data: any): QuizGenerationParams {
    return QuizGenerationParams.parse(data);
  }
}
