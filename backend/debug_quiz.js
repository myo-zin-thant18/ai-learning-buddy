import request from 'supertest';
import { app } from './src/app.ts';

async function debugQuizSubmission() {
  // First create a user and get token
  const userResponse = await request(app)
    .post('/auth/register')
    .send({
      name: 'Debug User',
      email: `debug-${Date.now()}@example.com`,
      password: 'password123',
      native_language: 'en',
    });

  const token = userResponse.body.token;
  console.log('Token obtained:', token ? 'Yes' : 'No');

  // Generate a quiz first
  const quizResponse = await request(app)
    .get('/quiz/generate')
    .set('Authorization', `Bearer ${token}`)
    .query({
      language: 'es',
      level: 'A2',
      topic: 'Food',
      question_count: 2,
    });

  console.log('Quiz generated:', quizResponse.status);
  if (quizResponse.status !== 200) {
    console.log('Quiz error:', quizResponse.body);
    return;
  }

  const quiz = quizResponse.body;
  console.log('Quiz ID:', quiz.id);

  // Now try to submit
  const submissionData = {
    quiz_id: quiz.id,
    answers: [
      {
        question_id: quiz.questions[0].id,
        selected_answer: 'A',
        time_taken: 2000,
      },
      {
        question_id: quiz.questions[1].id,
        selected_answer: 'B',
        time_taken: 3000,
      },
    ],
  };

  console.log('Submitting with data:', JSON.stringify(submissionData, null, 2));

  const response = await request(app)
    .post('/quiz/submit')
    .set('Authorization', `Bearer ${token}`)
    .send(submissionData);

  console.log('Submit response status:', response.status);
  console.log('Submit response body:', response.body);
}

debugQuizSubmission().catch(console.error);
