import request from 'supertest';
import app from '../../src/app.js';

// Helper to create supertest instance without starting server
export function createTestApp() {
  return request(app);
}

// Helper to create test user data
export const createTestUser = (overrides: Partial<{ email: string; password: string }> = {}) => ({
  email: overrides.email || 'test@example.com',
  password: overrides.password || 'password123',
});

// Helper to create test profile data
export function createTestProfile(overrides: Partial<TestProfile> = {}): TestProfile {
  return {
    target_languages: ['es'],
    level: 'A2',
    goals: 'Travel conversations',
    preferences: {},
    availability: {},
    timezone: 'America/New_York',
    ...overrides,
  };
}

// Type definitions for test data
export interface TestUser {
  email: string;
  password: string;
}

export interface TestProfile {
  target_languages: string[];
  level: string;
  goals: string;
  preferences: Record<string, unknown>;
  availability: Record<string, unknown>;
  timezone: string;
}
