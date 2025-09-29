import { describe, it, expect } from '@jest/globals';
import { createTestApp, createTestUser } from '../utils/testApp.js';

describe('Subscription Endpoints', () => {
  const app = createTestApp();

  describe('GET /subscriptions/plans', () => {
    it('should return 200 with available subscription plans', async () => {
      const response = await app.get('/subscriptions/plans').expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      // Each plan should have required fields
      if (response.body.length > 0) {
        const plan = response.body[0];
        expect(plan).toHaveProperty('id');
        expect(plan).toHaveProperty('name');
        expect(plan).toHaveProperty('price');
        expect(plan).toHaveProperty('currency');
        expect(plan).toHaveProperty('features');
      }
    });

    it('should not require authentication', async () => {
      // Public endpoint - should work without token
      await app.get('/subscriptions/plans').expect(200);
    });
  });

  describe('GET /me/subscription', () => {
    it('should return 200 with user subscription status', async () => {
      const userData = createTestUser({
        email: 'subscription@example.com',
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      const response = await app
        .get('/me/subscription')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('plan');
      // New users should have 'free' status
      expect(['free', 'active', 'expired', 'cancelled']).toContain(response.body.status);
    });

    it('should return 401 without valid token', async () => {
      await app.get('/me/subscription').expect(401);
    });
  });

  describe('POST /subscriptions/subscribe', () => {
    it('should return 200 with subscription confirmation', async () => {
      const userData = createTestUser({
        email: 'subscribe@example.com',
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      const subscriptionData = {
        plan_id: 'premium-monthly',
        payment_method: 'stripe',
        payment_token: 'tok_visa', // Test token
      };

      const response = await app
        .post('/subscriptions/subscribe')
        .set('Authorization', `Bearer ${token}`)
        .send(subscriptionData)
        .expect(200);

      expect(response.body).toHaveProperty('subscription_id');
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('plan');
      expect(response.body).toHaveProperty('next_billing_date');
    });

    it('should validate subscription data', async () => {
      const userData = createTestUser({
        email: 'subscribevalidate@example.com',
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      await app
        .post('/subscriptions/subscribe')
        .set('Authorization', `Bearer ${token}`)
        .send({
          plan_id: 'invalid-plan', // Invalid plan ID
          payment_method: 'stripe',
          payment_token: 'tok_visa',
        })
        .expect(400);
    });

    it('should return 401 without valid token', async () => {
      const subscriptionData = {
        plan_id: 'premium-monthly',
        payment_method: 'stripe',
        payment_token: 'tok_visa',
      };

      await app.post('/subscriptions/subscribe').send(subscriptionData).expect(401);
    });
  });

  describe('POST /subscriptions/cancel', () => {
    it('should return 200 when cancelling subscription', async () => {
      const userData = createTestUser({
        email: 'cancel@example.com',
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      const response = await app
        .post('/subscriptions/cancel')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('cancelled_at');
      expect(response.body).toHaveProperty('access_until');
    });

    it('should return 400 if no active subscription', async () => {
      const userData = createTestUser({
        email: 'cancelnoactive@example.com',
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      await app.post('/subscriptions/cancel').set('Authorization', `Bearer ${token}`).expect(400);
    });

    it('should return 401 without valid token', async () => {
      await app.post('/subscriptions/cancel').expect(401);
    });
  });

  describe('GET /subscriptions/usage', () => {
    it('should return 200 with usage statistics', async () => {
      const userData = createTestUser({
        email: 'usage@example.com',
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      const response = await app
        .get('/subscriptions/usage')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveProperty('current_period');
      expect(response.body).toHaveProperty('chats_used');
      expect(response.body).toHaveProperty('chats_limit');
      expect(response.body).toHaveProperty('quizzes_used');
      expect(response.body).toHaveProperty('quizzes_limit');
    });

    it('should return 401 without valid token', async () => {
      await app.get('/subscriptions/usage').expect(401);
    });
  });
});
