import { describe, it, expect } from '@jest/globals';
import { createTestApp, createTestUser } from '../utils/testApp.js';

describe('Matching Endpoints', () => {
  const app = createTestApp();

  describe('POST /matching/find-partner', () => {
    it('should return 200 with matched partner or queue status', async () => {
      const userData = createTestUser({
        email: 'matching@example.com',
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      const matchingData = {
        target_language: 'es',
        native_language: 'en',
        level: 'A2',
        topic: 'travel',
      };

      const response = await app
        .post('/matching/find-partner')
        .set('Authorization', `Bearer ${token}`)
        .send(matchingData)
        .expect(200);

      // Should return either a match or queue status
      expect(response.body).toHaveProperty('status');
      expect(['matched', 'queued']).toContain(response.body.status);

      if (response.body.status === 'matched') {
        expect(response.body).toHaveProperty('partner');
        expect(response.body).toHaveProperty('session_id');
      } else if (response.body.status === 'queued') {
        expect(response.body).toHaveProperty('queue_position');
        expect(response.body).toHaveProperty('estimated_wait');
      }
    });

    it('should validate matching criteria', async () => {
      const userData = createTestUser({
        email: 'matchingvalidate@example.com',
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      await app
        .post('/matching/find-partner')
        .set('Authorization', `Bearer ${token}`)
        .send({
          target_language: 'invalid-lang', // Invalid language
          native_language: 'en',
          level: 'A2',
          topic: 'travel',
        })
        .expect(400);
    });

    it('should return 401 without valid token', async () => {
      const matchingData = {
        target_language: 'es',
        native_language: 'en',
        level: 'A2',
        topic: 'travel',
      };

      await app.post('/matching/find-partner').send(matchingData).expect(401);
    });
  });

  describe('POST /matching/cancel', () => {
    it('should return 200 when cancelling match request', async () => {
      const userData = createTestUser({
        email: 'matchingcancel@example.com',
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      const response = await app
        .post('/matching/cancel')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveProperty('status', 'cancelled');
      expect(response.body).toHaveProperty('message');
    });

    it('should return 400 if no active match request', async () => {
      const userData = createTestUser({
        email: 'matchingcancelnoactive@example.com',
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      await app.post('/matching/cancel').set('Authorization', `Bearer ${token}`).expect(400);
    });

    it('should return 401 without valid token', async () => {
      await app.post('/matching/cancel').expect(401);
    });
  });

  describe('GET /matching/status', () => {
    it('should return 200 with current matching status', async () => {
      const userData = createTestUser({
        email: 'matchingstatus@example.com',
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      const response = await app
        .get('/matching/status')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveProperty('status');
      expect(['idle', 'queued', 'matched', 'in_session']).toContain(response.body.status);

      // If queued, should include queue info
      if (response.body.status === 'queued') {
        expect(response.body).toHaveProperty('queue_position');
        expect(response.body).toHaveProperty('estimated_wait');
      }

      // If matched or in_session, should include partner info
      if (['matched', 'in_session'].includes(response.body.status)) {
        expect(response.body).toHaveProperty('partner');
        expect(response.body).toHaveProperty('session_id');
      }
    });

    it('should return 401 without valid token', async () => {
      await app.get('/matching/status').expect(401);
    });
  });

  describe('POST /matching/sessions/:id/end', () => {
    it('should return 200 when ending matching session', async () => {
      const userData = createTestUser({
        email: 'matchingend@example.com',
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      const response = await app
        .post('/matching/sessions/test-session-123/end')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveProperty('status', 'ended');
      expect(response.body).toHaveProperty('session_id', 'test-session-123');
      expect(response.body).toHaveProperty('duration');
    });

    it('should return 404 for non-existent session', async () => {
      const userData = createTestUser({
        email: 'matchingend404@example.com',
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      await app
        .post('/matching/sessions/non-existent-session/end')
        .set('Authorization', `Bearer ${token}`)
        .expect(404);
    });

    it('should return 401 without valid token', async () => {
      await app.post('/matching/sessions/test-session-123/end').expect(401);
    });
  });

  describe('GET /matching/history', () => {
    it('should return 200 with matching session history', async () => {
      const userData = createTestUser({
        email: 'matchinghistory@example.com',
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      const response = await app
        .get('/matching/history')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      // Should return empty array if no history yet
    });

    it('should support pagination', async () => {
      const userData = createTestUser({
        email: 'matchinghistorypagination@example.com',
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      const response = await app
        .get('/matching/history')
        .set('Authorization', `Bearer ${token}`)
        .query({ page: 1, limit: 10 })
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should return 401 without valid token', async () => {
      await app.get('/matching/history').expect(401);
    });
  });
});
