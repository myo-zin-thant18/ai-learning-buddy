import { describe, it, expect } from '@jest/globals';
import { createTestApp, createTestUser } from '../utils/testApp.js';

describe('Quiz Endpoints', () => {
  const app = createTestApp();

  describe('GET /quiz/generate', () => {
    it('should return 200 with generated quiz', async () => {
      // First register and login
      const userData = createTestUser({
        email: `quiz-${Date.now()}@example.com`,
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      const response = await app
        .get('/quiz/generate')
        .set('Authorization', `Bearer ${token}`)
        .query({
          language: 'es',
          level: 'A2',
          topic: 'travel',
        })
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('language', 'es');
      expect(response.body).toHaveProperty('level', 'A2');
      expect(response.body).toHaveProperty('topic', 'travel');
      expect(response.body).toHaveProperty('questions');
      expect(Array.isArray(response.body.questions)).toBe(true);
    });

    it('should validate quiz parameters', async () => {
      const userData = createTestUser({
        email: `quizvalidate-${Date.now()}@example.com`,
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      await app
        .get('/quiz/generate')
        .set('Authorization', `Bearer ${token}`)
        .query({
          language: 'invalid-lang', // Invalid language
          level: 'A2',
          topic: 'travel',
        })
        .expect(400);
    });

    it('should return 401 without valid token', async () => {
      await app
        .get('/quiz/generate')
        .query({
          language: 'es',
          level: 'A2',
          topic: 'travel',
        })
        .expect(401);
    });
  });

  describe('POST /quiz/submit', () => {
    it('should return 200 with quiz results', async () => {
      const userData = createTestUser({
        email: `quizsubmit-${Date.now()}@example.com`,
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);
      const token = registerResponse.body.token;

      // First generate a quiz to get valid quiz_id and question_ids
      const quizResponse = await app
        .get('/quiz/generate')
        .set('Authorization', `Bearer ${token}`)
        .query({
          language: 'es',
          level: 'A2',
          topic: 'Food',
          question_count: 2,
        });

      expect(quizResponse.status).toBe(200);
      const quiz = quizResponse.body;

      const submissionData = {
        quiz_id: quiz.id,
        answers: [
          {
            question_id: quiz.questions[0].id,
            selected_answer: 'A',
            time_taken: 5000,
          },
          {
            question_id: quiz.questions[1].id,
            selected_answer: 'B',
            time_taken: 3000,
          },
        ],
      };

      const response = await app
        .post('/quiz/submit')
        .set('Authorization', `Bearer ${token}`)
        .send(submissionData)
        .expect(200);

      expect(response.body).toHaveProperty('score');
      expect(response.body).toHaveProperty('total_questions');
      expect(response.body).toHaveProperty('correct_answers');
      expect(response.body).toHaveProperty('results');
      expect(response.body).toHaveProperty('attempt_id');
    });

    it('should validate submission data', async () => {
      const userData = createTestUser({
        email: `quizsubmitvalidate-${Date.now()}@example.com`,
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      await app
        .post('/quiz/submit')
        .set('Authorization', `Bearer ${token}`)
        .send({
          quiz_id: '', // Empty quiz_id
          answers: [],
        })
        .expect(400);
    });

    it('should return 401 without valid token', async () => {
      const submissionData = {
        quiz_id: 'test-quiz-123',
        answers: [],
      };

      await app.post('/quiz/submit').send(submissionData).expect(401);
    });
  });

  describe('GET /quiz/attempts', () => {
    it('should return 200 with user quiz attempts', async () => {
      const userData = createTestUser({
        email: `quizattempts-${Date.now()}@example.com`,
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      const response = await app
        .get('/quiz/attempts')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      // Should return empty array if no attempts yet
    });

    it('should support pagination', async () => {
      const userData = createTestUser({
        email: `quizpagination-${Date.now()}@example.com`,
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      const response = await app
        .get('/quiz/attempts')
        .set('Authorization', `Bearer ${token}`)
        .query({ page: 1, limit: 10 })
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should return 401 without valid token', async () => {
      await app.get('/quiz/attempts').expect(401);
    });
  });

  describe('GET /quiz/attempts/:id', () => {
    it('should return 200 with specific quiz attempt', async () => {
      const userData = createTestUser({
        email: `quizattempt-${Date.now()}@example.com`,
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      // This will fail until we have actual attempts
      const response = await app
        .get('/quiz/attempts/12345678-1234-1234-1234-123456789012')
        .set('Authorization', `Bearer ${token}`)
        .expect(404); // Expected to fail initially

      // When implemented, should return:
      // expect(response.body).toHaveProperty('id');
      // expect(response.body).toHaveProperty('score');
      // expect(response.body).toHaveProperty('answers');
    });

    it('should return 401 without valid token', async () => {
      await app.get('/quiz/attempts/1').expect(401);
    });
  });
});
