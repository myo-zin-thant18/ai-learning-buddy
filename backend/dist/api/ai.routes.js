import { Router } from 'express';
import { AIService } from '../services/ai.service.js';
import { authenticateToken } from '../middleware/auth.js';
import { z } from 'zod';
const router = Router();
// Validation schemas
const GrammarAnalysisRequestSchema = z.object({
    text: z.string().min(1).max(5000),
});
const LearningTipsRequestSchema = z.object({
    currentLevel: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
    recentMistakes: z.array(z.string()).optional().default([]),
    strengths: z.array(z.string()).optional().default([]),
});
/**
 * POST /ai/grammar-analysis
 * Analyze grammar and provide corrections
 */
router.post('/grammar-analysis', authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        // Validate request body
        const validation = GrammarAnalysisRequestSchema.safeParse(req.body);
        if (!validation.success) {
            res.status(400).json({
                error: 'Validation Error',
                message: 'Invalid request data',
                details: validation.error.errors,
            });
            return;
        }
        const { text } = validation.data;
        const aiService = AIService.getInstance();
        const analysis = await aiService.analyzeGrammar(text);
        res.json({
            success: true,
            data: analysis,
        });
    }
    catch (error) {
        console.error('Grammar analysis error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to analyze grammar',
        });
    }
});
/**
 * POST /ai/learning-tips
 * Get personalized learning suggestions
 */
router.post('/learning-tips', authenticateToken, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        // Validate request body
        const validation = LearningTipsRequestSchema.safeParse(req.body);
        if (!validation.success) {
            res.status(400).json({
                error: 'Validation Error',
                message: 'Invalid request data',
                details: validation.error.errors,
            });
            return;
        }
        const { currentLevel, recentMistakes, strengths } = validation.data;
        const aiService = AIService.getInstance();
        const tips = await aiService.generateLearningTips(currentLevel, recentMistakes, strengths);
        res.json({
            success: true,
            data: tips,
        });
    }
    catch (error) {
        console.error('Learning tips error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to generate learning tips',
        });
    }
});
/**
 * GET /ai/status
 * Check AI service status
 */
router.get('/status', async (req, res) => {
    try {
        const hasApiKey = !!process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here';
        res.json({
            success: true,
            data: {
                aiEnabled: hasApiKey,
                features: {
                    smartResponses: hasApiKey,
                    grammarAnalysis: hasApiKey,
                    learningTips: hasApiKey,
                },
            },
        });
    }
    catch (error) {
        console.error('AI status check error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to check AI status',
        });
    }
});
export default router;
//# sourceMappingURL=ai.routes.js.map