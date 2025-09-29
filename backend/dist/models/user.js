import { z } from 'zod';
import pool from '../db/pool.js';
// Zod schemas for validation
export const CreateUserSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
});
export const UserSchema = z.object({
    id: z.string().uuid(),
    email: z.string().email(),
    password_hash: z.string(),
    created_at: z.date(),
    updated_at: z.date(),
});
// Database operations
export class UserModel {
    pool;
    constructor(dbPool = pool) {
        this.pool = dbPool;
    }
    async create(userData) {
        const validated = CreateUserSchema.parse(userData);
        const client = await this.pool.connect();
        try {
            const result = await client.query(`INSERT INTO users (email, password_hash, created_at, updated_at) 
         VALUES ($1, $2, NOW(), NOW()) 
         RETURNING id, email, created_at, updated_at`, [validated.email, validated.password] // Note: password should be hashed
            );
            return result.rows[0];
        }
        finally {
            client.release();
        }
    }
    async findByEmail(email) {
        const client = await this.pool.connect();
        try {
            const result = await client.query('SELECT * FROM users WHERE email = $1', [email]);
            return result.rows[0] || null;
        }
        finally {
            client.release();
        }
    }
    async findById(id) {
        const client = await this.pool.connect();
        try {
            const result = await client.query('SELECT id, email, created_at, updated_at FROM users WHERE id = $1', [id]);
            return result.rows[0] || null;
        }
        finally {
            client.release();
        }
    }
    async exists(email) {
        const client = await this.pool.connect();
        try {
            const result = await client.query('SELECT 1 FROM users WHERE email = $1', [email]);
            return result.rows.length > 0;
        }
        finally {
            client.release();
        }
    }
}
//# sourceMappingURL=user.js.map