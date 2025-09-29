import { beforeAll, afterAll } from '@jest/globals';

beforeAll(async (): Promise<void> => {
  // Setup test environment - skip DB connection for now since endpoints don't exist
  process.env.NODE_ENV = 'test';
  process.env.LOG_LEVEL = 'silent';
  process.env.JWT_SECRET = 'test-jwt-secret-key-for-testing-only-do-not-use-in-production';
});

afterAll(async (): Promise<void> => {
  // Clean up test environment
  delete process.env.NODE_ENV;
  delete process.env.LOG_LEVEL;
});

// Helper to clear test data between tests (will implement when DB is set up)
export async function clearTestData(): Promise<void> {
  // Placeholder - will implement when models exist
}
