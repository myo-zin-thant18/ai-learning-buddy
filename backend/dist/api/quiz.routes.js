import { Router } from 'express';
import { z } from 'zod';
import { QuizService } from '../services/quiz.service.js';
import { SubmitQuizData } from '../models/quizAttempt.js';
import { authenticateToken } from '../middleware/auth.js';
const router = Router();
// Validation schemas
const GenerateQuizQuery = z.object({
    language: z.string().min(2).max(5),
    level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
    topic: z.string().min(1).max(100),
    question_count: z.coerce.number().int().positive().default(10),
});
const PaginationQuery = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
});
const QuizAttemptsQuery = PaginationQuery.extend({
    status: z.enum(['in_progress', 'completed', 'abandoned']).optional(),
});
// Helper function to validate UUID
const isValidUUID = (id) => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidRegex.test(id);
};
/**
 * @route GET /quiz/generate
 * @desc Generate a new quiz based on user preferences
 * @access Private
 */
router.get('/generate', authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({
                error: 'Authentication Error',
                message: 'User not authenticated',
            });
            return;
        }
        // Validate query parameters
        const queryValidation = GenerateQuizQuery.safeParse(req.query);
        if (!queryValidation.success) {
            res.status(400).json({
                error: 'Validation Error',
                message: 'Invalid quiz parameters',
                details: queryValidation.error.errors,
            });
            return;
        }
        const params = queryValidation.data;
        // Additional validation
        if (!QuizService.isValidLanguageCode(params.language)) {
            res.status(400).json({
                error: 'Validation Error',
                message: 'Invalid language code',
            });
            return;
        }
        // Generate quiz
        const quiz = await QuizService.generateQuiz(userId, params);
        res.status(200).json({
            id: quiz.id,
            language: quiz.language,
            level: quiz.level,
            topic: quiz.topic,
            questions: quiz.questions,
            total_questions: quiz.total_questions,
            estimated_duration: quiz.estimated_duration,
            difficulty_score: quiz.difficulty_score,
            status: quiz.status,
            created_at: quiz.created_at,
        });
    }
    catch (error) {
        console.error('Quiz generation error:', error);
        res.status(500).json({
            error: 'Server Error',
            message: 'Failed to generate quiz',
        });
    }
});
/**
 * @route POST /quiz/submit
 * @desc Submit quiz answers and get results
 * @access Private
 */
router.post('/submit', authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({
                error: 'Authentication Error',
                message: 'User not authenticated',
            });
            return;
        }
        // Validate request body
        const bodyValidation = SubmitQuizData.safeParse(req.body);
        if (!bodyValidation.success) {
            res.status(400).json({
                error: 'Validation Error',
                message: 'Invalid submission data',
                details: bodyValidation.error.errors,
            });
            return;
        }
        const submissionData = bodyValidation.data;
        // Submit quiz and get results
        const result = await QuizService.submitQuiz(userId, submissionData);
        res.status(200).json({
            attempt_id: result.attempt_id,
            score: result.score,
            total_questions: result.total_questions,
            correct_answers: result.correct_answers,
            percentage: result.percentage,
            results: result.results,
            time_taken: result.time_taken,
        });
    }
    catch (error) {
        console.error('Quiz submission error:', error);
        if (error.message === 'Quiz not found or access denied') {
            res.status(404).json({
                error: 'Not Found',
                message: 'Quiz not found',
            });
            return;
        }
        res.status(500).json({
            error: 'Server Error',
            message: 'Failed to submit quiz',
        });
    }
});
/**
 * @route GET /quiz/attempts
 * @desc Get user's quiz attempts with pagination
 * @access Private
 */
router.get('/attempts', authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({
                error: 'Authentication Error',
                message: 'User not authenticated',
            });
            return;
        }
        // Validate query parameters
        const queryValidation = QuizAttemptsQuery.safeParse(req.query);
        if (!queryValidation.success) {
            res.status(400).json({
                error: 'Validation Error',
                message: 'Invalid query parameters',
                details: queryValidation.error.errors,
            });
            return;
        }
        const { page, limit, status } = queryValidation.data;
        // Build options object with only defined values
        const options = {
            page,
            limit,
        };
        if (status) {
            options.status = status;
        }
        // Get user's attempts
        const attempts = await QuizService.getUserAttempts(userId, options);
        res.status(200).json(attempts.map(attempt => ({
            id: attempt.id,
            quiz_id: attempt.quiz_id,
            score: attempt.score,
            total_questions: attempt.total_questions,
            correct_answers: attempt.correct_answers,
            percentage: attempt.percentage,
            time_taken: attempt.time_taken,
            status: attempt.status,
            started_at: attempt.started_at,
            completed_at: attempt.completed_at,
            // Include quiz info if available from joined query
            language: attempt.language,
            level: attempt.level,
            topic: attempt.topic,
        })));
    }
    catch (error) {
        console.error('Get quiz attempts error:', error);
        res.status(500).json({
            error: 'Server Error',
            message: 'Failed to retrieve quiz attempts',
        });
    }
});
/**
 * @route GET /quiz/attempts/:id
 * @desc Get specific quiz attempt by ID
 * @access Private
 */
router.get('/attempts/:id', authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({
                error: 'Authentication Error',
                message: 'User not authenticated',
            });
            return;
        }
        const { id } = req.params;
        if (!id) {
            res.status(400).json({
                error: 'Validation Error',
                message: 'Missing attempt ID',
            });
            return;
        }
        // Validate UUID format
        if (!isValidUUID(id)) {
            res.status(400).json({
                error: 'Validation Error',
                message: 'Invalid attempt ID format',
            });
            return;
        }
        // Get attempt
        const attempt = await QuizService.getAttemptById(id, userId);
        if (!attempt) {
            res.status(404).json({
                error: 'Not Found',
                message: 'Quiz attempt not found',
            });
            return;
        }
        res.status(200).json({
            id: attempt.id,
            quiz_id: attempt.quiz_id,
            answers: attempt.answers,
            score: attempt.score,
            total_questions: attempt.total_questions,
            correct_answers: attempt.correct_answers,
            percentage: attempt.percentage,
            time_taken: attempt.time_taken,
            status: attempt.status,
            started_at: attempt.started_at,
            completed_at: attempt.completed_at,
        });
    }
    catch (error) {
        console.error('Get quiz attempt error:', error);
        res.status(500).json({
            error: 'Server Error',
            message: 'Failed to retrieve quiz attempt',
        });
    }
});
/**
 * @route GET /quiz/topics
 * @desc Get available quiz topics
 * @access Public
 */
router.get('/topics', (_req, res) => {
    const topics = QuizService.getAvailableTopics();
    res.status(200).json({
        topics: topics.map(topic => ({
            id: topic,
            name: topic.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        })),
    });
});
/**
 * @route GET /quiz/stats
 * @desc Get user's quiz statistics
 * @access Private
 */
router.get('/stats', authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({
                error: 'Authentication Error',
                message: 'User not authenticated',
            });
            return;
        }
        const stats = await QuizService.getUserQuizStats(userId);
        res.status(200).json(stats);
    }
    catch (error) {
        console.error('Get quiz stats error:', error);
        res.status(500).json({
            error: 'Server Error',
            message: 'Failed to retrieve quiz statistics',
        });
    }
});
export default router;
//# sourceMappingURL=quiz.routes.js.map