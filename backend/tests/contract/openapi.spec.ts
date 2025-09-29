import { describe, it, expect } from '@jest/globals';
import fs from 'fs';
import yaml from 'js-yaml';
import path from 'path';

describe('OpenAPI Contract Coverage', () => {
  it('should have OpenAPI spec file', () => {
    const specPath = path.join(
      process.cwd(),
      '../specs/001-ai-language-learning/contracts/openapi.yaml'
    );
    expect(fs.existsSync(specPath)).toBe(true);
  });

  it('should enumerate all required endpoints', () => {
    const specPath = path.join(
      process.cwd(),
      '../specs/001-ai-language-learning/contracts/openapi.yaml'
    );
    const specContent = fs.readFileSync(specPath, 'utf8');
    const spec = yaml.load(specContent) as any;

    const expectedPaths = [
      '/auth/register',
      '/auth/login',
      '/me/profile',
      '/chat/sessions',
      '/chat/sessions/{sessionId}/messages',
      '/quizzes',
      '/quizzes/{quizId}/attempts',
      '/quizzes/{quizId}/attempts/{attemptId}/answers',
      '/subscription',
      '/matching/preferences',
      '/matching/request',
    ];

    const actualPaths = Object.keys(spec.paths || {});

    expectedPaths.forEach(path => {
      expect(actualPaths).toContain(path);
    });

    expect(actualPaths.length).toBeGreaterThanOrEqual(expectedPaths.length);
  });

  it('should have required HTTP methods for each endpoint', () => {
    const specPath = path.join(
      process.cwd(),
      '../specs/001-ai-language-learning/contracts/openapi.yaml'
    );
    const specContent = fs.readFileSync(specPath, 'utf8');
    const spec = yaml.load(specContent) as any;

    // Key endpoint method requirements
    expect(spec.paths['/auth/register']).toHaveProperty('post');
    expect(spec.paths['/auth/login']).toHaveProperty('post');
    expect(spec.paths['/me/profile']).toHaveProperty('get');
    expect(spec.paths['/me/profile']).toHaveProperty('put');
    expect(spec.paths['/chat/sessions']).toHaveProperty('post');
    expect(spec.paths['/chat/sessions']).toHaveProperty('get');
    expect(spec.paths['/quizzes']).toHaveProperty('post');
    expect(spec.paths['/quizzes']).toHaveProperty('get');
  });
});
