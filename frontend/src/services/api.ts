import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000';

// Create axios instance with default config
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors globally
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Types
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ChatSession {
  id: string;
  user_id: string;
  topic: string;
  language: string;
  difficulty: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  status: 'active' | 'completed' | 'abandoned';
  message_count: number;
  started_at: string;
  ended_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  content: string;
  role: 'user' | 'assistant';
  createdAt: string;
}

export interface Quiz {
  id: string;
  title: string;
  description?: string;
  language: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  questions: QuizQuestion[];
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  userId: string;
  answers: Record<string, number>;
  score: number;
  maxScore: number;
  completedAt: string;
}

export interface LearnerProfile {
  id: string;
  userId: string;
  nativeLanguage?: string;
  targetLanguages: string[];
  proficiencyLevel?: string;
  learningGoals: string[];
  dailyGoalMinutes?: number;
  timezone?: string;
  preferences: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

// Auth API
export const authApi = {
  register: async (data: {
    email: string;
    password: string;
    name: string;
  }): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  login: async (data: { email: string; password: string }): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
    localStorage.removeItem('token');
  },
};

// Chat API
export const chatApi = {
  createSession: async (data: {
    topic: string;
    language: string; // 2-character ISO code
    difficulty: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  }): Promise<ChatSession> => {
    const response = await api.post('/chat/sessions', data);
    return response.data;
  },

  getSessions: async (): Promise<ChatSession[]> => {
    const response = await api.get('/chat/sessions');
    return response.data.sessions || [];
  },

  sendMessage: async (sessionId: string, content: string): Promise<ChatMessage> => {
    const response = await api.post(`/chat/sessions/${sessionId}/messages`, { content });
    return response.data;
  },

  getMessages: async (sessionId: string): Promise<ChatMessage[]> => {
    const response = await api.get(`/chat/sessions/${sessionId}/messages`);
    return response.data;
  },
};

// Quiz API
export const quizApi = {
  generateQuiz: async (data: {
    topic: string;
    language: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    questionCount?: number;
  }): Promise<Quiz> => {
    // Map difficulty to CEFR levels
    const difficultyMap = {
      beginner: 'A1',
      intermediate: 'B1',
      advanced: 'C1',
    };

    // Use language code instead of full name (for English only)
    const languageCode = 'en';

    const params = new URLSearchParams({
      language: languageCode,
      level: difficultyMap[data.difficulty],
      topic: data.topic,
      question_count: (data.questionCount || 5).toString(),
    });

    const response = await api.get(`/quiz/generate?${params}`);
    return response.data;
  },

  createQuiz: async (data: {
    title: string;
    description?: string;
    language: string;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    questions: Omit<QuizQuestion, 'id'>[];
  }): Promise<Quiz> => {
    const response = await api.post('/quiz', data);
    return response.data;
  },

  getQuiz: async (id: string): Promise<Quiz> => {
    const response = await api.get(`/quiz/${id}`);
    return response.data;
  },

  submitAttempt: async (quizId: string, answers: Record<string, number>): Promise<QuizAttempt> => {
    const response = await api.post(`/quiz/${quizId}/attempt`, { answers });
    return response.data;
  },

  getUserAttempts: async (): Promise<QuizAttempt[]> => {
    const response = await api.get('/quiz/attempts/user');
    return response.data;
  },
};

// Profile API
export const profileApi = {
  getProfile: async (): Promise<LearnerProfile> => {
    const response = await api.get('/me/profile');
    return response.data;
  },

  updateProfile: async (
    data: Partial<Omit<LearnerProfile, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>
  ): Promise<LearnerProfile> => {
    const response = await api.put('/me/profile', data);
    return response.data;
  },
};
