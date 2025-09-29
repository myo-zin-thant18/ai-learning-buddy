import { Router } from 'express';
import { AuthService, LoginSchema } from '../services/auth.service.js';
import { CreateUserSchema } from '../models/user.js';
import { z } from 'zod';
const router = Router();
const authService = new AuthService();
// POST /auth/register
router.post('/register', async (req, res, next) => {
    try {
        // Validate request body
        const userData = CreateUserSchema.parse(req.body);
        // Register user
        const result = await authService.register(userData);
        res.status(201).json(result);
    }
    catch (error) {
        if (error instanceof z.ZodError) {
            res.status(400).json({
                error: 'Validation Error',
                message: error.errors[0]?.message || 'Invalid request data',
                details: error.errors,
            });
            return;
        }
        if (error instanceof Error) {
            if (error.message === 'Email already exists') {
                res.status(409).json({
                    error: 'Conflict',
                    message: 'Email already exists',
                });
                return;
            }
        }
        next(error);
    }
});
// POST /auth/login
router.post('/login', async (req, res, next) => {
    try {
        // Validate request body
        const loginData = LoginSchema.parse(req.body);
        // Authenticate user
        const result = await authService.login(loginData);
        res.status(200).json(result);
    }
    catch (error) {
        if (error instanceof z.ZodError) {
            res.status(400).json({
                error: 'Validation Error',
                message: error.errors[0]?.message || 'Invalid request data',
                details: error.errors,
            });
            return;
        }
        if (error instanceof Error) {
            if (error.message === 'Invalid credentials') {
                res.status(401).json({
                    error: 'Unauthorized',
                    message: 'Invalid credentials',
                });
                return;
            }
        }
        next(error);
    }
});
export default router;
//# sourceMappingURL=auth.routes.js.map