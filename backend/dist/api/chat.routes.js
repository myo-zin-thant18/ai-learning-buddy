import { Router } from 'express';
import { ChatService } from '../services/chat.service.js';
import { authenticateToken } from '../middleware/auth.js';
import { z } from 'zod';
const router = Router();
// Apply authentication to all chat routes
router.use(authenticateToken);
// Validation schemas
const CreateSessionRequestSchema = z.object({
    language: z.string().length(2),
    topic: z.string().min(1).max(100),
    difficulty: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
});
const SendMessageRequestSchema = z.object({
    content: z.string().min(1).max(5000),
    type: z.enum(['user']).default('user'),
});
// Helper function to validate UUID
function isValidUUID(str) {
    if (!str)
        return false;
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str);
}
/**
 * POST /chat/sessions
 * Create a new chat session
 */
router.post('/sessions', async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        // Validate request body
        const validation = CreateSessionRequestSchema.safeParse(req.body);
        if (!validation.success) {
            res.status(400).json({
                error: 'Validation Error',
                message: 'Invalid session data',
                details: validation.error.errors,
            });
            return;
        }
        const sessionData = validation.data;
        // Additional business logic validation
        const businessValidation = ChatService.validateSessionData(sessionData);
        if (!businessValidation.valid) {
            res.status(400).json({
                error: 'Validation Error',
                message: 'Invalid session data',
                details: businessValidation.errors,
            });
            return;
        }
        const session = await ChatService.createSession(userId, sessionData);
        res.status(201).json(session);
    }
    catch (error) {
        console.error('Error creating chat session:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to create chat session',
        });
    }
});
/**
 * GET /chat/sessions/:id
 * Get a specific chat session
 */
router.get('/sessions/:id', async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const sessionId = req.params.id;
        if (!isValidUUID(sessionId)) {
            res.status(400).json({
                error: 'Invalid Request',
                message: 'Invalid session ID format',
            });
            return;
        }
        const session = await ChatService.getSession(sessionId, userId);
        if (!session) {
            res.status(404).json({
                error: 'Not Found',
                message: 'Chat session not found',
            });
            return;
        }
        // Get messages for the session
        const { messages } = await ChatService.getSessionMessages(sessionId, userId, { limit: 50 });
        res.json({
            ...session,
            messages,
        });
    }
    catch (error) {
        console.error('Error fetching chat session:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch chat session',
        });
    }
});
/**
 * GET /chat/sessions
 * Get user's chat sessions
 */
router.get('/sessions', async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const page = parseInt(req.query.page) || 1;
        const limit = Math.min(parseInt(req.query.limit) || 20, 100);
        const status = req.query.status;
        const offset = (page - 1) * limit;
        const { sessions, total } = await ChatService.getUserSessions(userId, {
            limit,
            offset,
            status,
        });
        res.json({
            sessions,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    }
    catch (error) {
        console.error('Error fetching chat sessions:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch chat sessions',
        });
    }
});
/**
 * POST /chat/sessions/:id/messages
 * Send a message in a chat session
 */
router.post('/sessions/:id/messages', async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const sessionId = req.params.id;
        if (!isValidUUID(sessionId)) {
            res.status(400).json({
                error: 'Invalid Request',
                message: 'Invalid session ID format',
            });
            return;
        }
        // Validate request body
        const validation = SendMessageRequestSchema.safeParse(req.body);
        if (!validation.success) {
            res.status(400).json({
                error: 'Validation Error',
                message: 'Invalid message data',
                details: validation.error.errors,
            });
            return;
        }
        const { content } = validation.data;
        // Additional business logic validation
        const businessValidation = ChatService.validateMessage(content);
        if (!businessValidation.valid) {
            res.status(400).json({
                error: 'Validation Error',
                message: 'Invalid message content',
                details: businessValidation.errors,
            });
            return;
        }
        const response = await ChatService.sendMessage(sessionId, userId, content);
        res.status(201).json(response);
    }
    catch (error) {
        console.error('Error sending message:', error);
        if (error instanceof Error && error.message === 'Chat session not found') {
            res.status(404).json({
                error: 'Not Found',
                message: 'Chat session not found',
            });
            return;
        }
        if (error instanceof Error && error.message === 'Chat session is not active') {
            res.status(400).json({
                error: 'Bad Request',
                message: 'Chat session is not active',
            });
            return;
        }
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to send message',
        });
    }
});
/**
 * PUT /chat/sessions/:id/end
 * End a chat session
 */
router.put('/sessions/:id/end', async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const sessionId = req.params.id;
        if (!isValidUUID(sessionId)) {
            res.status(400).json({
                error: 'Invalid Request',
                message: 'Invalid session ID format',
            });
            return;
        }
        const session = await ChatService.endSession(sessionId, userId);
        if (!session) {
            res.status(404).json({
                error: 'Not Found',
                message: 'Chat session not found',
            });
            return;
        }
        res.json(session);
    }
    catch (error) {
        console.error('Error ending chat session:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to end chat session',
        });
    }
});
/**
 * GET /chat/sessions/:id/stats
 * Get session statistics
 */
router.get('/sessions/:id/stats', async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const sessionId = req.params.id;
        if (!isValidUUID(sessionId)) {
            res.status(400).json({
                error: 'Invalid Request',
                message: 'Invalid session ID format',
            });
            return;
        }
        const stats = await ChatService.getSessionStats(sessionId, userId);
        res.json(stats);
    }
    catch (error) {
        console.error('Error fetching session stats:', error);
        if (error instanceof Error && error.message === 'Chat session not found') {
            res.status(404).json({
                error: 'Not Found',
                message: 'Chat session not found',
            });
            return;
        }
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to fetch session statistics',
        });
    }
});
/**
 * DELETE /chat/sessions/:id
 * Delete a chat session
 */
router.delete('/sessions/:id', async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ error: 'User not authenticated' });
            return;
        }
        const sessionId = req.params.id;
        if (!isValidUUID(sessionId)) {
            res.status(400).json({
                error: 'Invalid Request',
                message: 'Invalid session ID format',
            });
            return;
        }
        const deleted = await ChatService.deleteSession(sessionId, userId);
        if (!deleted) {
            res.status(404).json({
                error: 'Not Found',
                message: 'Chat session not found',
            });
            return;
        }
        res.json({
            message: 'Chat session deleted successfully',
        });
    }
    catch (error) {
        console.error('Error deleting chat session:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Failed to delete chat session',
        });
    }
});
export default router;
//# sourceMappingURL=chat.routes.js.map