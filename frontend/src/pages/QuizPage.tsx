import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quizApi } from '../services/api';
import type { Quiz, QuizAttempt } from '../services/api';
import { Brain, Trophy, Clock } from 'lucide-react';

const QuizPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'generate' | 'attempts'>('generate');
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<QuizAttempt | null>(null);

  const [generateForm, setGenerateForm] = useState({
    topic: '',
    language: 'English',
    difficulty: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
    questionCount: 5,
  });

  const queryClient = useQueryClient();

  // Generate quiz mutation
  const generateQuizMutation = useMutation({
    mutationFn: quizApi.generateQuiz,
    onSuccess: quiz => {
      setSelectedQuiz(quiz);
      setUserAnswers({});
      setQuizResult(null);
    },
  });

  // Submit quiz mutation
  const submitQuizMutation = useMutation({
    mutationFn: ({ quizId, answers }: { quizId: string; answers: Record<string, number> }) =>
      quizApi.submitAttempt(quizId, answers),
    onSuccess: result => {
      setQuizResult(result);
      queryClient.invalidateQueries({ queryKey: ['quizAttempts'] });
    },
  });

  // Fetch user attempts
  const { data: attempts = [], isLoading: attemptsLoading } = useQuery({
    queryKey: ['quizAttempts'],
    queryFn: quizApi.getUserAttempts,
    enabled: activeTab === 'attempts',
  });

  const handleGenerateQuiz = () => {
    if (!generateForm.topic.trim()) return;
    generateQuizMutation.mutate(generateForm);
  };

  const handleAnswerChange = (questionId: string, answerIndex: number) => {
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex,
    }));
  };

  const handleSubmitQuiz = () => {
    if (!selectedQuiz) return;

    // Check if all questions are answered
    const allAnswered = selectedQuiz.questions.every(q => userAnswers[q.id] !== undefined);
    if (!allAnswered) {
      alert('Please answer all questions before submitting.');
      return;
    }

    submitQuizMutation.mutate({
      quizId: selectedQuiz.id,
      answers: userAnswers,
    });
  };

  const getScoreColor = (score: number, maxScore: number) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Language Quizzes</h1>
          <p className="mt-2 text-gray-600">
            Generate AI-powered quizzes to test your language skills
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('generate')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'generate'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Generate Quiz
              </button>
              <button
                onClick={() => setActiveTab('attempts')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'attempts'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                My Attempts
              </button>
            </nav>
          </div>
        </div>

        {activeTab === 'generate' ? (
          <div className="space-y-6">
            {!selectedQuiz ? (
              /* Quiz Generation Form */
              <div className="card">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Create New Quiz</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
                    <input
                      type="text"
                      placeholder="e.g., English grammar, vocabulary, idioms..."
                      className="input-field"
                      value={generateForm.topic}
                      onChange={e => setGenerateForm(prev => ({ ...prev, topic: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
                    <select
                      className="input-field"
                      value={generateForm.language}
                      onChange={e =>
                        setGenerateForm(prev => ({ ...prev, language: e.target.value }))
                      }
                    >
                      <option value="English">English</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Difficulty
                    </label>
                    <select
                      className="input-field"
                      value={generateForm.difficulty}
                      onChange={e =>
                        setGenerateForm(prev => ({
                          ...prev,
                          difficulty: e.target.value as 'beginner' | 'intermediate' | 'advanced',
                        }))
                      }
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Number of Questions
                    </label>
                    <select
                      className="input-field"
                      value={generateForm.questionCount}
                      onChange={e =>
                        setGenerateForm(prev => ({
                          ...prev,
                          questionCount: parseInt(e.target.value),
                        }))
                      }
                    >
                      <option value={5}>5 Questions</option>
                      <option value={10}>10 Questions</option>
                      <option value={15}>15 Questions</option>
                      <option value={20}>20 Questions</option>
                    </select>
                  </div>
                </div>
                <div className="mt-6">
                  <button
                    onClick={handleGenerateQuiz}
                    disabled={generateQuizMutation.isPending || !generateForm.topic.trim()}
                    className="btn-primary"
                  >
                    {generateQuizMutation.isPending ? (
                      <>
                        <Brain className="animate-spin -ml-1 mr-2 h-4 w-4" />
                        Generating Quiz...
                      </>
                    ) : (
                      <>
                        <Brain className="-ml-1 mr-2 h-4 w-4" />
                        Generate Quiz
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : quizResult ? (
              /* Quiz Results */
              <div className="card">
                <div className="text-center">
                  <Trophy className="h-12 w-12 mx-auto mb-4 text-yellow-500" />
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Quiz Complete!</h2>
                  <div
                    className={`text-3xl font-bold mb-4 ${getScoreColor(quizResult.score, quizResult.maxScore)}`}
                  >
                    {quizResult.score} / {quizResult.maxScore}
                  </div>
                  <p className="text-gray-600 mb-6">
                    You scored {Math.round((quizResult.score / quizResult.maxScore) * 100)}%
                  </p>
                  <div className="flex gap-4 justify-center">
                    <button
                      onClick={() => {
                        setSelectedQuiz(null);
                        setQuizResult(null);
                        setUserAnswers({});
                      }}
                      className="btn-primary"
                    >
                      Generate New Quiz
                    </button>
                    <button onClick={() => setActiveTab('attempts')} className="btn-secondary">
                      View All Attempts
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Quiz Taking Interface */
              <div className="card">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">{selectedQuiz.title}</h2>
                    <p className="text-gray-600">
                      {selectedQuiz.language} • {selectedQuiz.difficulty} level
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Questions</p>
                    <p className="text-lg font-semibold">{selectedQuiz.questions.length}</p>
                  </div>
                </div>

                <div className="space-y-6">
                  {selectedQuiz.questions.map((question, index) => (
                    <div key={question.id} className="border border-gray-200 rounded-lg p-4">
                      <h3 className="font-medium text-gray-900 mb-4">
                        {index + 1}. {question.question}
                      </h3>
                      <div className="space-y-2">
                        {question.options.map((option, optionIndex) => (
                          <label key={optionIndex} className="flex items-center">
                            <input
                              type="radio"
                              name={`question-${question.id}`}
                              value={optionIndex}
                              checked={userAnswers[question.id] === optionIndex}
                              onChange={() => handleAnswerChange(question.id, optionIndex)}
                              className="mr-3 text-primary-600 focus:ring-primary-500"
                            />
                            <span className="text-gray-700">{option}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex gap-4">
                  <button
                    onClick={handleSubmitQuiz}
                    disabled={submitQuizMutation.isPending}
                    className="btn-primary"
                  >
                    {submitQuizMutation.isPending ? 'Submitting...' : 'Submit Quiz'}
                  </button>
                  <button onClick={() => setSelectedQuiz(null)} className="btn-secondary">
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Quiz Attempts */
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Quiz Attempts</h2>
            {attemptsLoading ? (
              <div className="text-center py-8 text-gray-500">Loading attempts...</div>
            ) : attempts.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Trophy className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                No quiz attempts yet. Generate your first quiz to get started!
              </div>
            ) : (
              <div className="space-y-4">
                {attempts.map(attempt => (
                  <div key={attempt.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">Quiz Attempt</h3>
                        <p className="text-sm text-gray-500 flex items-center mt-1">
                          <Clock className="h-4 w-4 mr-1" />
                          {new Date(attempt.completedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`text-lg font-semibold ${getScoreColor(attempt.score, attempt.maxScore)}`}
                        >
                          {attempt.score} / {attempt.maxScore}
                        </p>
                        <p className="text-sm text-gray-500">
                          {Math.round((attempt.score / attempt.maxScore) * 100)}%
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizPage;
