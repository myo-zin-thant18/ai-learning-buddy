export declare class AIService {
    private static instance;
    private constructor();
    static getInstance(): AIService;
    /**
     * Generate AI tutor response for English learning conversations
     */
    generateTutorResponse(userMessage: string, sessionContext: {
        topic: string;
        difficulty: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
        conversationHistory: Array<{
            role: 'user' | 'assistant';
            content: string;
        }>;
    }): Promise<string>;
    /**
     * Analyze grammar and provide corrections
     */
    analyzeGrammar(text: string): Promise<{
        hasErrors: boolean;
        corrections: Array<{
            original: string;
            corrected: string;
            explanation: string;
        }>;
        overallFeedback: string;
    }>;
    /**
     * Generate personalized learning suggestions
     */
    generateLearningTips(currentLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2', recentMistakes: string[], strengths: string[]): Promise<{
        tips: string[];
        nextTopics: string[];
        practiceExercises: string[];
    }>;
    private buildSystemPrompt;
    private getFallbackResponse;
    private getDefaultLearningTips;
}
//# sourceMappingURL=ai.service.d.ts.map