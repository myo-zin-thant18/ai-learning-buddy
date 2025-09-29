import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserModel, type CreateUser, type SafeUser } from '../models/user.js';
import { z } from 'zod';

// Environment configuration
const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12', 10);

// Helper function to get JWT secret dynamically
const getJwtSecret = () => process.env.JWT_SECRET || 'your-secret-key';

// Request/Response schemas
export const LoginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export const AuthResponseSchema = z.object({
  token: z.string(),
  user: z.object({
    id: z.string().uuid(),
    email: z.string().email(),
    created_at: z.date(),
    updated_at: z.date(),
  }),
});

export type LoginRequest = z.infer<typeof LoginSchema>;
export type AuthResponse = z.infer<typeof AuthResponseSchema>;

export class AuthService {
  private userModel: UserModel;

  constructor(userModel: UserModel = new UserModel()) {
    this.userModel = userModel;
  }

  async register(userData: CreateUser): Promise<AuthResponse> {
    // Check if user already exists
    const existingUser = await this.userModel.findByEmail(userData.email);
    if (existingUser) {
      throw new Error('Email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, BCRYPT_ROUNDS);

    // Create user
    const user = await this.userModel.create({
      email: userData.email,
      password: hashedPassword,
    });

    // Generate JWT token
    const token = jwt.sign({ userId: user.id, email: user.email }, getJwtSecret(), {
      expiresIn: '24h',
    });

    return {
      token,
      user,
    };
  }

  async login(loginData: LoginRequest): Promise<AuthResponse> {
    const validated = LoginSchema.parse(loginData);

    // Find user by email
    const user = await this.userModel.findByEmail(validated.email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const passwordValid = await bcrypt.compare(validated.password, user.password_hash);
    if (!passwordValid) {
      throw new Error('Invalid credentials');
    }

    // Generate JWT token
    const token = jwt.sign({ userId: user.id, email: user.email }, getJwtSecret(), {
      expiresIn: '24h',
    });

    // Return user without password hash
    const { password_hash, ...safeUser } = user;

    return {
      token,
      user: safeUser,
    };
  }

  async verifyToken(token: string): Promise<SafeUser> {
    try {
      const decoded = jwt.verify(token, getJwtSecret()) as { userId: string; email: string };

      const user = await this.userModel.findById(decoded.userId);
      if (!user) {
        throw new Error('User not found');
      }

      return user;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }
}
