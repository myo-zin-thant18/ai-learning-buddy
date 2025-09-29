import { QuizModel, Quiz, QuizGenerationParams, CreateQuizData } from '../models/quiz.js';
import {
  QuizAttemptModel,
  QuizAttempt,
  SubmitQuizData,
  QuizSubmissionResult,
  CreateQuizAttemptData,
} from '../models/quizAttempt.js';

export class QuizService {
  /**
   * Generate a new quiz based on user preferences
   */
  static async generateQuiz(userId: string, params: QuizGenerationParams): Promise<Quiz> {
    // Validate parameters
    const validatedParams = QuizModel.validateGenerationParams(params);

    // Generate questions using the model's mock implementation
    const questions = QuizModel.generateQuestions(validatedParams);

    // Create quiz data
    const quizData: CreateQuizData = {
      user_id: userId,
      language: validatedParams.language,
      level: validatedParams.level,
      topic: validatedParams.topic,
      questions,
    };

    // Validate and create the quiz
    const validatedQuizData = QuizModel.validate(quizData);
    return await QuizModel.create(validatedQuizData);
  }

  /**
   * Get quiz by ID with user ownership check
   */
  static async getQuizById(quizId: string, userId: string): Promise<Quiz | null> {
    const quiz = await QuizModel.findById(quizId);

    if (!quiz || quiz.user_id !== userId) {
      return null; // Not found or not owned by user
    }

    return quiz;
  }

  /**
   * Get user's quiz history with pagination
   */
  static async getUserQuizzes(
    userId: string,
    options: {
      page?: number;
      limit?: number;
      language?: string;
      level?: string;
      topic?: string;
      status?: string;
    } = {}
  ): Promise<Quiz[]> {
    const page = options.page ?? 1;
    const limit = options.limit ?? 10;
    const offset = (page - 1) * limit;

    const searchOptions: any = {
      limit,
      offset,
    };

    if (options.language) searchOptions.language = options.language;
    if (options.level) searchOptions.level = options.level;
    if (options.topic) searchOptions.topic = options.topic;
    if (options.status) searchOptions.status = options.status;

    return await QuizModel.findByUserId(userId, searchOptions);
  }

  /**
   * Start a quiz attempt or get existing in-progress attempt
   */
  static async startQuizAttempt(userId: string, quizId: string): Promise<QuizAttempt> {
    // Check if quiz exists and belongs to user
    const quiz = await this.getQuizById(quizId, userId);
    if (!quiz) {
      throw new Error('Quiz not found or access denied');
    }

    // Check for existing in-progress attempt
    const existingAttempt = await QuizAttemptModel.findByUserAndQuiz(userId, quizId, 'in_progress');

    if (existingAttempt) {
      return existingAttempt;
    }

    // Create new attempt
    const attemptData: CreateQuizAttemptData = {
      user_id: userId,
      quiz_id: quizId,
      answers: [],
    };

    const validatedAttemptData = QuizAttemptModel.validate(attemptData);
    return await QuizAttemptModel.create(validatedAttemptData);
  }

  /**
   * Submit quiz answers and get results
   */
  static async submitQuiz(
    userId: string,
    submissionData: SubmitQuizData
  ): Promise<QuizSubmissionResult> {
    // Validate submission data
    const validatedSubmission = QuizAttemptModel.validateSubmission(submissionData);

    // Get the quiz to verify ownership and get questions
    const quiz = await this.getQuizById(validatedSubmission.quiz_id, userId);
    if (!quiz) {
      throw new Error('Quiz not found or access denied');
    }

    // Find or create attempt for this user and quiz
    let attempt = await QuizAttemptModel.findByUserAndQuiz(
      userId,
      validatedSubmission.quiz_id,
      'in_progress'
    );

    if (!attempt) {
      // Create new attempt if none exists
      const attemptData: CreateQuizAttemptData = {
        user_id: userId,
        quiz_id: validatedSubmission.quiz_id,
        answers: [],
      };
      attempt = await QuizAttemptModel.create(attemptData);
    }

    // Submit answers and get results
    const result = await QuizAttemptModel.submitAnswers(
      attempt.id,
      validatedSubmission.answers,
      quiz.questions
    );

    // Mark quiz as completed
    await QuizModel.updateStatus(quiz.id, 'completed');

    return result;
  }

  /**
   * Get user's quiz attempts with pagination
   */
  static async getUserAttempts(
    userId: string,
    options: {
      page?: number;
      limit?: number;
      status?: string;
    } = {}
  ): Promise<QuizAttempt[]> {
    const page = options.page ?? 1;
    const limit = options.limit ?? 10;
    const offset = (page - 1) * limit;

    return await QuizAttemptModel.findByUserId(userId, {
      limit,
      offset,
      status: options.status as any,
    });
  }

  /**
   * Get specific quiz attempt by ID
   */
  static async getAttemptById(attemptId: string, userId: string): Promise<QuizAttempt | null> {
    const attempt = await QuizAttemptModel.findById(attemptId);

    if (!attempt || attempt.user_id !== userId) {
      return null; // Not found or not owned by user
    }

    return attempt;
  }

  /**
   * Get user's quiz statistics
   */
  static async getUserQuizStats(userId: string): Promise<{
    totalQuizzes: number;
    totalAttempts: number;
    averageScore: number;
    completionRate: number;
    levelDistribution: Record<string, number>;
    languageDistribution: Record<string, number>;
  }> {
    // This would typically involve more complex queries
    // For now, return a simple implementation
    const quizzes = await QuizModel.findByUserId(userId);
    const attempts = await QuizAttemptModel.findByUserId(userId);

    const completedAttempts = attempts.filter(a => a.status === 'completed');
    const averageScore =
      completedAttempts.length > 0
        ? completedAttempts.reduce((sum, a) => sum + (a.percentage ?? 0), 0) /
          completedAttempts.length
        : 0;

    const levelDistribution: Record<string, number> = {};
    const languageDistribution: Record<string, number> = {};

    quizzes.forEach(quiz => {
      levelDistribution[quiz.level] = (levelDistribution[quiz.level] ?? 0) + 1;
      languageDistribution[quiz.language] = (languageDistribution[quiz.language] ?? 0) + 1;
    });

    return {
      totalQuizzes: quizzes.length,
      totalAttempts: attempts.length,
      averageScore: Math.round(averageScore * 100) / 100,
      completionRate:
        attempts.length > 0 ? Math.round((completedAttempts.length / attempts.length) * 100) : 0,
      levelDistribution,
      languageDistribution,
    };
  }

  /**
   * Abandon an in-progress quiz attempt
   */
  static async abandonAttempt(attemptId: string, userId: string): Promise<QuizAttempt | null> {
    const attempt = await this.getAttemptById(attemptId, userId);
    if (!attempt) {
      return null;
    }

    if (attempt.status !== 'in_progress') {
      throw new Error('Can only abandon in-progress attempts');
    }

    return await QuizAttemptModel.updateStatus(attemptId, 'abandoned');
  }

  /**
   * Delete a quiz and all its attempts
   */
  static async deleteQuiz(quizId: string, userId: string): Promise<boolean> {
    const quiz = await this.getQuizById(quizId, userId);
    if (!quiz) {
      return false;
    }

    return await QuizModel.delete(quizId);
  }

  /**
   * Validate CEFR level
   */
  static isValidCEFRLevel(level: string): boolean {
    return ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(level);
  }

  /**
   * Validate language code (basic implementation)
   */
  static isValidLanguageCode(language: string): boolean {
    // Common language codes - in production, this would be more comprehensive
    const validCodes = [
      'en',
      'es',
      'fr',
      'de',
      'it',
      'pt',
      'ru',
      'zh',
      'ja',
      'ko',
      'ar',
      'hi',
      'nl',
      'sv',
      'no',
      'da',
      'fi',
      'pl',
      'tr',
    ];
    return validCodes.includes(language);
  }

  /**
   * Get available quiz topics
   */
  static getAvailableTopics(): string[] {
    return [
      'travel',
      'business',
      'daily_life',
      'food_dining',
      'technology',
      'health_medical',
      'education',
      'hobbies',
      'family_relationships',
      'shopping',
      'transportation',
      'weather_environment',
      'culture_customs',
      'work_career',
      'entertainment',
    ];
  }
}
