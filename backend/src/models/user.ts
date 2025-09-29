import { z } from 'zod';
import pool from '../db/pool.js';
import type { Pool } from 'pg';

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

// TypeScript types
export type CreateUser = z.infer<typeof CreateUserSchema>;
export type User = z.infer<typeof UserSchema>;
export type SafeUser = Omit<User, 'password_hash'>;

// Database operations
export class UserModel {
  private pool: Pool;

  constructor(dbPool: Pool = pool) {
    this.pool = dbPool;
  }

  async create(userData: CreateUser): Promise<SafeUser> {
    const validated = CreateUserSchema.parse(userData);

    const client = await this.pool.connect();
    try {
      const result = await client.query(
        `INSERT INTO users (email, password_hash, created_at, updated_at) 
         VALUES ($1, $2, NOW(), NOW()) 
         RETURNING id, email, created_at, updated_at`,
        [validated.email, validated.password] // Note: password should be hashed
      );

      return result.rows[0] as SafeUser;
    } finally {
      client.release();
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    const client = await this.pool.connect();
    try {
      const result = await client.query('SELECT * FROM users WHERE email = $1', [email]);

      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async findById(id: string): Promise<SafeUser | null> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        'SELECT id, email, created_at, updated_at FROM users WHERE id = $1',
        [id]
      );

      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async exists(email: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const result = await client.query('SELECT 1 FROM users WHERE email = $1', [email]);

      return result.rows.length > 0;
    } finally {
      client.release();
    }
  }
}
