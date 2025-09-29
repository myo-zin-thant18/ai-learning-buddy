import { z } from 'zod';
import type { Pool } from 'pg';
export declare const CreateUserSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    password: string;
    email: string;
}, {
    password: string;
    email: string;
}>;
export declare const UserSchema: z.ZodObject<{
    id: z.ZodString;
    email: z.ZodString;
    password_hash: z.ZodString;
    created_at: z.ZodDate;
    updated_at: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    email: string;
    id: string;
    password_hash: string;
    created_at: Date;
    updated_at: Date;
}, {
    email: string;
    id: string;
    password_hash: string;
    created_at: Date;
    updated_at: Date;
}>;
export type CreateUser = z.infer<typeof CreateUserSchema>;
export type User = z.infer<typeof UserSchema>;
export type SafeUser = Omit<User, 'password_hash'>;
export declare class UserModel {
    private pool;
    constructor(dbPool?: Pool);
    create(userData: CreateUser): Promise<SafeUser>;
    findByEmail(email: string): Promise<User | null>;
    findById(id: string): Promise<SafeUser | null>;
    exists(email: string): Promise<boolean>;
}
//# sourceMappingURL=user.d.ts.map