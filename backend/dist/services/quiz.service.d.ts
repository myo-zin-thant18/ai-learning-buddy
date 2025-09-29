import { Quiz, QuizGenerationParams } from '../models/quiz.js';
import { QuizAttempt, SubmitQuizData, QuizSubmissionResult } from '../models/quizAttempt.js';
export declare class QuizService {
    /**
     * Generate a new quiz based on user preferences
     */
    static generateQuiz(userId: string, params: QuizGenerationParams): Promise<Quiz>;
    /**
     * Get quiz by ID with user ownership check
     */
    static getQuizById(quizId: string, userId: string): Promise<Quiz | null>;
    /**
     * Get user's quiz history with pagination
     */
    static getUserQuizzes(userId: string, options?: {
        page?: number;
        limit?: number;
        language?: string;
        level?: string;
        topic?: string;
        status?: string;
    }): Promise<Quiz[]>;
    /**
     * Start a quiz attempt or get existing in-progress attempt
     */
    static startQuizAttempt(userId: string, quizId: string): Promise<QuizAttempt>;
    /**
     * Submit quiz answers and get results
     */
    static submitQuiz(userId: string, submissionData: SubmitQuizData): Promise<QuizSubmissionResult>;
    /**
     * Get user's quiz attempts with pagination
     */
    static getUserAttempts(userId: string, options?: {
        page?: number;
        limit?: number;
        status?: string;
    }): Promise<QuizAttempt[]>;
    /**
     * Get specific quiz attempt by ID
     */
    static getAttemptById(attemptId: string, userId: string): Promise<QuizAttempt | null>;
    /**
     * Get user's quiz statistics
     */
    static getUserQuizStats(userId: string): Promise<{
        totalQuizzes: number;
        totalAttempts: number;
        averageScore: number;
        completionRate: number;
        levelDistribution: Record<string, number>;
        languageDistribution: Record<string, number>;
    }>;
    /**
     * Abandon an in-progress quiz attempt
     */
    static abandonAttempt(attemptId: string, userId: string): Promise<QuizAttempt | null>;
    /**
     * Delete a quiz and all its attempts
     */
    static deleteQuiz(quizId: string, userId: string): Promise<boolean>;
    /**
     * Validate CEFR level
     */
    static isValidCEFRLevel(level: string): boolean;
    /**
     * Validate language code (basic implementation)
     */
    static isValidLanguageCode(language: string): boolean;
    /**
     * Get available quiz topics
     */
    static getAvailableTopics(): string[];
}
//# sourceMappingURL=quiz.service.d.ts.map