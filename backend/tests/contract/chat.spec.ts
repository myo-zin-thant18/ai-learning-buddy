import { describe, it, expect } from '@jest/globals';
import { createTestApp, createTestUser } from '../utils/testApp.js';

describe('Chat Endpoints', () => {
  const app = createTestApp();

  describe('POST /chat/sessions', () => {
    it('should return 201 with new chat session', async () => {
      // First register and login
      const userData = createTestUser({
        email: `chat-${Date.now()}@example.com`,
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      const chatData = {
        language: 'es',
        topic: 'travel',
        difficulty: 'A2',
      };

      const response = await app
        .post('/chat/sessions')
        .set('Authorization', `Bearer ${token}`)
        .send(chatData)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('language', 'es');
      expect(response.body).toHaveProperty('topic', 'travel');
      expect(response.body).toHaveProperty('difficulty', 'A2');
      expect(response.body).toHaveProperty('status', 'active');
    });

    it('should validate chat session data', async () => {
      const userData = createTestUser({
        email: `chatvalidate-${Date.now()}@example.com`,
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      await app
        .post('/chat/sessions')
        .set('Authorization', `Bearer ${token}`)
        .send({
          language: 'invalid-lang', // Invalid language code
          topic: 'travel',
          difficulty: 'A2',
        })
        .expect(400);
    });

    it('should return 401 without valid token', async () => {
      const chatData = {
        language: 'es',
        topic: 'travel',
        difficulty: 'A2',
      };

      await app.post('/chat/sessions').send(chatData).expect(401);
    });
  });

  describe('GET /chat/sessions/:id', () => {
    it('should return 200 with chat session', async () => {
      const userData = createTestUser({
        email: `chatget-${Date.now()}@example.com`,
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      // Create a chat session first
      const chatData = {
        language: 'es',
        topic: 'travel',
        difficulty: 'A2',
      };

      const createResponse = await app
        .post('/chat/sessions')
        .set('Authorization', `Bearer ${token}`)
        .send(chatData);

      const sessionId = createResponse.body.id;

      const response = await app
        .get(`/chat/sessions/${sessionId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveProperty('id', sessionId);
      expect(response.body).toHaveProperty('language', 'es');
      expect(response.body).toHaveProperty('messages');
    });

    it('should return 404 for non-existent session', async () => {
      const userData = createTestUser({
        email: `chat404-${Date.now()}@example.com`,
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      await app
        .get('/chat/sessions/12345678-1234-4567-8901-123456789012')
        .set('Authorization', `Bearer ${token}`)
        .expect(404);
    });

    it('should return 401 without valid token', async () => {
      await app.get('/chat/sessions/12345678-1234-4567-8901-123456789012').expect(401);
    });
  });

  describe('POST /chat/sessions/:id/messages', () => {
    it('should return 201 with AI response', async () => {
      const userData = createTestUser({
        email: `chatmsg-${Date.now()}@example.com`,
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      // Create a chat session first
      const chatData = {
        language: 'es',
        topic: 'travel',
        difficulty: 'A2',
      };

      const createResponse = await app
        .post('/chat/sessions')
        .set('Authorization', `Bearer ${token}`)
        .send(chatData);

      const sessionId = createResponse.body.id;

      const messageData = {
        content: '¡Hola! ¿Cómo estás?',
        type: 'user',
      };

      const response = await app
        .post(`/chat/sessions/${sessionId}/messages`)
        .set('Authorization', `Bearer ${token}`)
        .send(messageData)
        .expect(201);

      expect(response.body).toHaveProperty('user_message');
      expect(response.body).toHaveProperty('ai_response');
      expect(response.body).toHaveProperty('corrections');
      expect(response.body).toHaveProperty('session_id', sessionId);
    });

    it('should validate message data', async () => {
      const userData = createTestUser({
        email: `chatmsgvalidate-${Date.now()}@example.com`,
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      await app
        .post('/chat/sessions/1/messages')
        .set('Authorization', `Bearer ${token}`)
        .send({
          content: '', // Empty content
          type: 'user',
        })
        .expect(400);
    });

    it('should return 401 without valid token', async () => {
      const messageData = {
        content: 'Hello',
        type: 'user',
      };

      await app.post('/chat/sessions/1/messages').send(messageData).expect(401);
    });
  });
});
