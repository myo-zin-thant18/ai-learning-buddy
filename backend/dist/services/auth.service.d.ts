import { UserModel, type CreateUser, type SafeUser } from '../models/user.js';
import { z } from 'zod';
export declare const LoginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    password: string;
    email: string;
}, {
    password: string;
    email: string;
}>;
export declare const AuthResponseSchema: z.ZodObject<{
    token: z.ZodString;
    user: z.ZodObject<{
        id: z.ZodString;
        email: z.ZodString;
        created_at: z.ZodDate;
        updated_at: z.ZodDate;
    }, "strip", z.ZodTypeAny, {
        email: string;
        id: string;
        created_at: Date;
        updated_at: Date;
    }, {
        email: string;
        id: string;
        created_at: Date;
        updated_at: Date;
    }>;
}, "strip", z.ZodTypeAny, {
    token: string;
    user: {
        email: string;
        id: string;
        created_at: Date;
        updated_at: Date;
    };
}, {
    token: string;
    user: {
        email: string;
        id: string;
        created_at: Date;
        updated_at: Date;
    };
}>;
export type LoginRequest = z.infer<typeof LoginSchema>;
export type AuthResponse = z.infer<typeof AuthResponseSchema>;
export declare class AuthService {
    private userModel;
    constructor(userModel?: UserModel);
    register(userData: CreateUser): Promise<AuthResponse>;
    login(loginData: LoginRequest): Promise<AuthResponse>;
    verifyToken(token: string): Promise<SafeUser>;
}
//# sourceMappingURL=auth.service.d.ts.map