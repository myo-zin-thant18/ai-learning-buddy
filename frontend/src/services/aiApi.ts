import { api } from './api';

export interface GrammarAnalysis {
  hasErrors: boolean;
  corrections: Array<{
    original: string;
    corrected: string;
    explanation: string;
  }>;
  overallFeedback: string;
}

export interface LearningTips {
  tips: string[];
  nextTopics: string[];
  practiceExercises: string[];
}

export interface AIStatus {
  aiEnabled: boolean;
  features: {
    smartResponses: boolean;
    grammarAnalysis: boolean;
    learningTips: boolean;
  };
}

// AI API endpoints
export const aiApi = {
  // Check AI service status
  getStatus: async (): Promise<AIStatus> => {
    const response = await api.get('/ai/status');
    return response.data.data;
  },

  // Analyze grammar in text
  analyzeGrammar: async (text: string): Promise<GrammarAnalysis> => {
    const response = await api.post('/ai/grammar-analysis', { text });
    return response.data.data;
  },

  // Get personalized learning tips
  getLearningTips: async (
    currentLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2',
    recentMistakes: string[] = [],
    strengths: string[] = []
  ): Promise<LearningTips> => {
    const response = await api.post('/ai/learning-tips', {
      currentLevel,
      recentMistakes,
      strengths,
    });
    return response.data.data;
  },
};
