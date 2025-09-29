import { describe, it, expect } from '@jest/globals';
import { createTestApp, createTestUser, createTestProfile } from '../utils/testApp.js';

describe('Profile Endpoints', () => {
  const app = createTestApp();

  describe('GET /me/profile', () => {
    it('should return 200 with user profile', async () => {
      // First register and login to get token
      const userData = createTestUser({
        email: `profile-${Date.now()}@example.com`,
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      // Create a profile first
      const profileData = createTestProfile({
        target_languages: ['es'],
        level: 'A2',
        goals: 'Travel conversations',
      });

      await app
        .put('/me/profile')
        .set('Authorization', `Bearer ${token}`)
        .send(profileData)
        .expect(200);

      // Now get the profile
      const response = await app
        .get('/me/profile')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveProperty('target_languages');
      expect(response.body).toHaveProperty('level');
      expect(response.body).toHaveProperty('goals');
    });

    it('should return 401 without valid token', async () => {
      await app.get('/me/profile').expect(401);
    });

    it('should return 401 with invalid token', async () => {
      await app.get('/me/profile').set('Authorization', 'Bearer invalid-token').expect(401);
    });
  });

  describe('PUT /me/profile', () => {
    it('should return 200 when updating profile', async () => {
      // Register and login first
      const userData = createTestUser({
        email: `profileupdate-${Date.now()}@example.com`,
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      const profileData = createTestProfile({
        target_languages: ['es', 'fr'],
        level: 'B1',
        goals: 'Business conversations',
      });

      const response = await app
        .put('/me/profile')
        .set('Authorization', `Bearer ${token}`)
        .send(profileData)
        .expect(200);

      expect(response.body).toHaveProperty('target_languages', ['es', 'fr']);
      expect(response.body).toHaveProperty('level', 'B1');
      expect(response.body).toHaveProperty('goals', 'Business conversations');
    });

    it('should validate profile data', async () => {
      const userData = createTestUser({
        email: `profilevalidate-${Date.now()}@example.com`,
        password: 'password123',
      });

      const registerResponse = await app.post('/auth/register').send(userData);

      const token = registerResponse.body.token;

      await app
        .put('/me/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({
          level: 'INVALID_LEVEL', // Invalid CEFR level
        })
        .expect(400);
    });

    it('should return 401 without valid token', async () => {
      const profileData = createTestProfile();

      await app.put('/me/profile').send(profileData).expect(401);
    });
  });
});
