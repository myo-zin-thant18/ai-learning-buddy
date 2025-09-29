import { z } from 'zod';
import pool from '../db/pool.js';
import { randomUUID } from 'crypto';

// Type definitions
export const AttemptStatus = z.enum(['in_progress', 'completed', 'abandoned']);

export const QuizAnswer = z.object({
  question_id: z.string(),
  selected_answer: z.string(),
  time_taken: z.number().int().positive(), // in milliseconds
  is_correct: z.boolean().optional(), // Set during grading
});

export const QuizAttempt = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  quiz_id: z.string().uuid(),
  answers: z.array(QuizAnswer),
  score: z.number().int().nonnegative(),
  total_questions: z.number().int().positive(),
  correct_answers: z.number().int().nonnegative(),
  percentage: z.number().optional(),
  time_taken: z.number().int().optional(), // Total time in seconds
  started_at: z.date(),
  completed_at: z.date().optional(),
  status: AttemptStatus.default('in_progress'),
  created_at: z.date(),
  updated_at: z.date(),
});

export const CreateQuizAttemptData = z.object({
  user_id: z.string().uuid(),
  quiz_id: z.string().uuid(),
  answers: z.array(QuizAnswer).default([]),
});

export const SubmitQuizData = z.object({
  quiz_id: z.string().uuid(),
  answers: z.array(QuizAnswer.omit({ is_correct: true })), // Don't include is_correct from client
});

export const QuizSubmissionResult = z.object({
  attempt_id: z.string().uuid(),
  score: z.number().int(),
  total_questions: z.number().int(),
  correct_answers: z.number().int(),
  percentage: z.number(),
  results: z.array(QuizAnswer), // Answers with is_correct populated
  time_taken: z.number().optional(),
});

export type QuizAttempt = z.infer<typeof QuizAttempt>;
export type CreateQuizAttemptData = z.infer<typeof CreateQuizAttemptData>;
export type QuizAnswer = z.infer<typeof QuizAnswer>;
export type SubmitQuizData = z.infer<typeof SubmitQuizData>;
export type QuizSubmissionResult = z.infer<typeof QuizSubmissionResult>;
export type AttemptStatus = z.infer<typeof AttemptStatus>;

export class QuizAttemptModel {
  /**
   * Create a new quiz attempt
   */
  static async create(data: CreateQuizAttemptData): Promise<QuizAttempt> {
    const id = randomUUID();

    // Get quiz info for total_questions
    const quizQuery = 'SELECT total_questions FROM quizzes WHERE id = $1';
    const quizResult = await pool.query(quizQuery, [data.quiz_id]);

    if (quizResult.rows.length === 0) {
      throw new Error('Quiz not found');
    }

    const totalQuestions = quizResult.rows[0].total_questions;

    const query = `
      INSERT INTO quiz_attempts (
        id, user_id, quiz_id, answers, score, total_questions, 
        correct_answers, passed, status, started_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now())
      RETURNING *
    `;

    const values = [
      id,
      data.user_id,
      data.quiz_id,
      JSON.stringify(data.answers),
      0, // Initial score
      totalQuestions,
      0, // Initial correct answers
      false, // Initial passed status
      'in_progress',
    ];

    const result = await pool.query(query, values);
    const attempt = result.rows[0];

    return {
      ...attempt,
      answers: attempt.answers,
      started_at: new Date(attempt.started_at),
      completed_at: attempt.completed_at ? new Date(attempt.completed_at) : undefined,
      created_at: new Date(attempt.created_at),
      updated_at: new Date(attempt.updated_at),
    };
  }

  /**
   * Find attempt by ID
   */
  static async findById(id: string): Promise<QuizAttempt | null> {
    const query = 'SELECT * FROM quiz_attempts WHERE id = $1';
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return null;
    }

    const attempt = result.rows[0];
    return {
      ...attempt,
      answers: attempt.answers,
      started_at: new Date(attempt.started_at),
      completed_at: attempt.completed_at ? new Date(attempt.completed_at) : undefined,
      created_at: new Date(attempt.created_at),
      updated_at: new Date(attempt.updated_at),
    };
  }

  /**
   * Find attempts by user ID
   */
  static async findByUserId(
    userId: string,
    options: {
      limit?: number;
      offset?: number;
      status?: AttemptStatus;
    } = {}
  ): Promise<QuizAttempt[]> {
    let query = `
      SELECT qa.*, q.language, q.level, q.topic
      FROM quiz_attempts qa
      JOIN quizzes q ON qa.quiz_id = q.id
      WHERE qa.user_id = $1
    `;
    const values: any[] = [userId];
    let paramIndex = 2;

    if (options.status) {
      query += ` AND qa.status = $${paramIndex++}`;
      values.push(options.status);
    }

    query += ` ORDER BY qa.started_at DESC`;

    if (options.limit) {
      query += ` LIMIT $${paramIndex++}`;
      values.push(options.limit);
    }
    if (options.offset) {
      query += ` OFFSET $${paramIndex++}`;
      values.push(options.offset);
    }

    const result = await pool.query(query, values);

    return result.rows.map(attempt => ({
      ...attempt,
      answers: attempt.answers,
      started_at: new Date(attempt.started_at),
      completed_at: attempt.completed_at ? new Date(attempt.completed_at) : undefined,
      created_at: new Date(attempt.created_at),
      updated_at: new Date(attempt.updated_at),
    }));
  }

  /**
   * Update attempt with submitted answers and calculate score
   */
  static async submitAnswers(
    attemptId: string,
    answers: QuizAnswer[],
    quizQuestions: any[]
  ): Promise<QuizSubmissionResult> {
    // Grade the answers
    const gradedAnswers = answers.map(answer => {
      const question = quizQuestions.find(q => q.id === answer.question_id);
      return {
        ...answer,
        is_correct: question ? question.correct_answer === answer.selected_answer : false,
      };
    });

    const correctAnswers = gradedAnswers.filter(a => a.is_correct).length;
    const totalQuestions = quizQuestions.length;
    const percentage = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
    const totalTime = Math.round(answers.reduce((sum, a) => sum + a.time_taken, 0) / 1000);

    // Update the attempt
    const query = `
      UPDATE quiz_attempts 
      SET 
        answers = $1,
        score = $2,
        correct_answers = $3,
        percentage = $4,
        time_taken = $5,
        completed_at = now(),
        status = 'completed',
        updated_at = now()
      WHERE id = $6
      RETURNING *
    `;

    const values = [
      JSON.stringify(gradedAnswers),
      correctAnswers,
      correctAnswers,
      percentage,
      totalTime,
      attemptId,
    ];

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      throw new Error('Attempt not found');
    }

    return {
      attempt_id: attemptId,
      score: correctAnswers,
      total_questions: totalQuestions,
      correct_answers: correctAnswers,
      percentage,
      results: gradedAnswers,
      time_taken: totalTime,
    };
  }

  /**
   * Find attempt by user and quiz (for checking existing attempts)
   */
  static async findByUserAndQuiz(
    userId: string,
    quizId: string,
    status?: AttemptStatus
  ): Promise<QuizAttempt | null> {
    let query = `
      SELECT * FROM quiz_attempts 
      WHERE user_id = $1 AND quiz_id = $2
    `;
    const values = [userId, quizId];

    if (status) {
      query += ` AND status = $3`;
      values.push(status);
    }

    query += ` ORDER BY started_at DESC LIMIT 1`;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const attempt = result.rows[0];
    return {
      ...attempt,
      answers: attempt.answers,
      started_at: new Date(attempt.started_at),
      completed_at: attempt.completed_at ? new Date(attempt.completed_at) : undefined,
      created_at: new Date(attempt.created_at),
      updated_at: new Date(attempt.updated_at),
    };
  }

  /**
   * Update attempt status
   */
  static async updateStatus(id: string, status: AttemptStatus): Promise<QuizAttempt | null> {
    const query = `
      UPDATE quiz_attempts 
      SET status = $1, updated_at = now()
      WHERE id = $2
      RETURNING *
    `;

    const result = await pool.query(query, [status, id]);

    if (result.rows.length === 0) {
      return null;
    }

    const attempt = result.rows[0];
    return {
      ...attempt,
      answers: attempt.answers,
      started_at: new Date(attempt.started_at),
      completed_at: attempt.completed_at ? new Date(attempt.completed_at) : undefined,
      created_at: new Date(attempt.created_at),
      updated_at: new Date(attempt.updated_at),
    };
  }

  /**
   * Delete an attempt
   */
  static async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM quiz_attempts WHERE id = $1';
    const result = await pool.query(query, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  /**
   * Validate creation data
   */
  static validate(data: any): CreateQuizAttemptData {
    return CreateQuizAttemptData.parse(data);
  }

  /**
   * Validate submission data
   */
  static validateSubmission(data: any): SubmitQuizData {
    return SubmitQuizData.parse(data);
  }
}
