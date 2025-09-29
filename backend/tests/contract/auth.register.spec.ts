import { describe, it, expect } from '@jest/globals';
import { createTestApp, createTestUser } from '../utils/testApp.js';

describe('POST /auth/register', () => {
  const app = createTestApp();

  it('should return 201 for valid registration', async () => {
    const userData = createTestUser({
      email: `user-${Date.now()}@example.com`,
      password: 'password123',
    });

    const response = await app.post('/auth/register').send(userData).expect(201);

    expect(response.body).toHaveProperty('token');
    expect(response.body).toHaveProperty('user');
    expect(response.body.user).toHaveProperty('id');
    expect(response.body.user).toHaveProperty('email', userData.email);
    expect(response.body.user).not.toHaveProperty('password');
    expect(response.body.user).not.toHaveProperty('password_hash');
  });

  it('should return 409 for duplicate email', async () => {
    const userData = createTestUser({
      email: `duplicate-${Date.now()}@example.com`,
      password: 'password123',
    });

    // First registration should succeed
    await app.post('/auth/register').send(userData).expect(201);

    // Second registration with same email should fail
    await app.post('/auth/register').send(userData).expect(409);
  });

  it('should validate email format', async () => {
    const userData = createTestUser({
      email: 'invalid-email',
      password: 'password123',
    });

    await app.post('/auth/register').send(userData).expect(400);
  });

  it('should validate password minimum length', async () => {
    const userData = createTestUser({
      email: 'test@example.com',
      password: 'short',
    });

    await app.post('/auth/register').send(userData).expect(400);
  });

  it('should require email and password fields', async () => {
    await app.post('/auth/register').send({}).expect(400);
  });
});
