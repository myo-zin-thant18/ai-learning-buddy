import OpenAI from 'openai';
// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || '',
});
export class AIService {
    static instance;
    constructor() { }
    static getInstance() {
        if (!AIService.instance) {
            AIService.instance = new AIService();
        }
        return AIService.instance;
    }
    /**
     * Generate AI tutor response for English learning conversations
     */
    async generateTutorResponse(userMessage, sessionContext) {
        try {
            const systemPrompt = this.buildSystemPrompt(sessionContext.topic, sessionContext.difficulty);
            const messages = [
                { role: 'system', content: systemPrompt },
                ...sessionContext.conversationHistory,
                { role: 'user', content: userMessage },
            ];
            const completion = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: messages,
                max_tokens: 300,
                temperature: 0.7,
            });
            return (completion.choices[0]?.message?.content ||
                "I apologize, but I couldn't generate a response right now. Please try again.");
        }
        catch (error) {
            console.error('AI Service Error:', error);
            return this.getFallbackResponse(sessionContext.difficulty);
        }
    }
    /**
     * Analyze grammar and provide corrections
     */
    async analyzeGrammar(text) {
        try {
            const prompt = `As an English grammar expert, analyze this text and provide corrections:

"${text}"

Please respond in JSON format:
{
  "hasErrors": boolean,
  "corrections": [
    {
      "original": "incorrect phrase",
      "corrected": "correct phrase", 
      "explanation": "brief explanation"
    }
  ],
  "overallFeedback": "encouraging feedback about the writing"
}`;
            const completion = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [{ role: 'user', content: prompt }],
                max_tokens: 400,
                temperature: 0.3,
            });
            const response = completion.choices[0]?.message?.content;
            if (response) {
                try {
                    return JSON.parse(response);
                }
                catch {
                    // Fallback if JSON parsing fails
                    return {
                        hasErrors: false,
                        corrections: [],
                        overallFeedback: 'Great job! Your English is improving.',
                    };
                }
            }
            throw new Error('No response from AI');
        }
        catch (error) {
            console.error('Grammar Analysis Error:', error);
            return {
                hasErrors: false,
                corrections: [],
                overallFeedback: "I couldn't analyze your grammar right now, but keep practicing!",
            };
        }
    }
    /**
     * Generate personalized learning suggestions
     */
    async generateLearningTips(currentLevel, recentMistakes, strengths) {
        try {
            const prompt = `As an English language learning expert, provide personalized advice for a ${currentLevel} level student.

Recent mistakes: ${recentMistakes.join(', ')}
Strengths: ${strengths.join(', ')}

Please provide 3 specific learning tips, 3 next topics to study, and 3 practice exercises. Format as JSON:
{
  "tips": ["tip1", "tip2", "tip3"],
  "nextTopics": ["topic1", "topic2", "topic3"],
  "practiceExercises": ["exercise1", "exercise2", "exercise3"]
}`;
            const completion = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [{ role: 'user', content: prompt }],
                max_tokens: 400,
                temperature: 0.7,
            });
            const response = completion.choices[0]?.message?.content;
            if (response) {
                try {
                    return JSON.parse(response);
                }
                catch {
                    return this.getDefaultLearningTips(currentLevel);
                }
            }
            throw new Error('No response from AI');
        }
        catch (error) {
            console.error('Learning Tips Error:', error);
            return this.getDefaultLearningTips(currentLevel);
        }
    }
    buildSystemPrompt(topic, difficulty) {
        const levelDescriptions = {
            A1: 'complete beginner level with simple vocabulary and basic grammar',
            A2: 'elementary level with expanded vocabulary and present/past tenses',
            B1: 'intermediate level with complex sentences and various tenses',
            B2: 'upper-intermediate level with nuanced vocabulary and advanced grammar',
            C1: 'advanced level with sophisticated language and complex ideas',
            C2: 'near-native level with mastery of subtle language nuances',
        };
        return `You are an expert English tutor helping a ${difficulty} (${levelDescriptions[difficulty]}) student practice English conversation about "${topic}".

Guidelines:
1. Respond naturally and conversationally about the topic
2. Use vocabulary and grammar appropriate for ${difficulty} level
3. Occasionally ask follow-up questions to encourage more conversation
4. Be supportive and encouraging
5. If the student makes errors, gently incorporate corrections in your response
6. Keep responses concise (50-100 words)
7. Stay focused on the topic: "${topic}"

Remember: You are a friendly, patient English tutor having a natural conversation.`;
    }
    getFallbackResponse(difficulty) {
        const responses = {
            A1: "That's interesting! Can you tell me more? I'd like to learn about your thoughts on this topic.",
            A2: 'I understand what you mean. What do you think about this situation? Please share more details.',
            B1: "That's a good point you've made. Could you elaborate on your opinion? I'm curious to hear more.",
            B2: 'Your perspective is quite interesting. How do you think this relates to other similar topics?',
            C1: "That's a sophisticated observation. What factors do you think contribute to this phenomenon?",
            C2: 'Your analysis demonstrates deep understanding. What implications might this have in broader contexts?',
        };
        return responses[difficulty] || responses.B1;
    }
    getDefaultLearningTips(level) {
        return {
            tips: [
                `Focus on expanding your ${level} level vocabulary`,
                'Practice speaking English for 10-15 minutes daily',
                'Read English content appropriate for your level',
            ],
            nextTopics: [
                'Daily routines and habits',
                'Food and dining experiences',
                'Travel and transportation',
            ],
            practiceExercises: [
                'Write 3 sentences about your day',
                'Describe your favorite meal',
                'Practice asking for directions',
            ],
        };
    }
}
//# sourceMappingURL=ai.service.js.map