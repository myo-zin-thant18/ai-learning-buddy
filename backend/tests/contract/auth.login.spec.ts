import { describe, it, expect } from '@jest/globals';
import { createTestApp, createTestUser } from '../utils/testApp.js';

describe('POST /auth/login', () => {
  const app = createTestApp();

  it('should return 200 with token for valid credentials', async () => {
    const userData = createTestUser({
      email: `logintest-${Date.now()}@example.com`,
      password: 'password123',
    });

    // Register user first
    await app.post('/auth/register').send(userData).expect(201);

    // Then login
    const response = await app
      .post('/auth/login')
      .send({
        email: userData.email,
        password: userData.password,
      })
      .expect(200);

    expect(response.body).toHaveProperty('token');
    expect(response.body).toHaveProperty('user');
    expect(response.body.user).toHaveProperty('email', userData.email);
    expect(response.body.user).not.toHaveProperty('password');
  });

  it('should return 401 for invalid email', async () => {
    await app
      .post('/auth/login')
      .send({
        email: 'nonexistent@example.com',
        password: 'password123',
      })
      .expect(401);
  });

  it('should return 401 for invalid password', async () => {
    const userData = createTestUser({
      email: `wrongpassword-${Date.now()}@example.com`,
      password: 'password123',
    });

    // Register user first
    await app.post('/auth/register').send(userData).expect(201);

    // Login with wrong password
    await app
      .post('/auth/login')
      .send({
        email: userData.email,
        password: 'wrongpassword',
      })
      .expect(401);
  });

  it('should validate request format', async () => {
    await app
      .post('/auth/login')
      .send({
        email: 'invalid-email',
        password: 'password123',
      })
      .expect(400);
  });

  it('should require email and password fields', async () => {
    await app.post('/auth/login').send({}).expect(400);
  });
});
