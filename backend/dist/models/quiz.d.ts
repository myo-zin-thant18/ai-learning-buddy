import { z } from 'zod';
export declare const CEFRLevel: z.ZodEnum<["A1", "A2", "B1", "B2", "C1", "C2"]>;
export declare const QuizStatus: z.ZodEnum<["generated", "in_progress", "completed"]>;
export declare const QuizQuestion: z.ZodObject<{
    id: z.ZodString;
    type: z.ZodEnum<["multiple_choice", "fill_blank", "translation", "listening"]>;
    question: z.ZodString;
    options: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    correct_answer: z.ZodString;
    explanation: z.ZodOptional<z.ZodString>;
    difficulty: z.ZodNumber;
    points: z.ZodDefault<z.ZodNumber>;
    audio_url: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    type: "multiple_choice" | "fill_blank" | "translation" | "listening";
    id: string;
    difficulty: number;
    question: string;
    correct_answer: string;
    points: number;
    options?: string[] | undefined;
    explanation?: string | undefined;
    audio_url?: string | undefined;
}, {
    type: "multiple_choice" | "fill_blank" | "translation" | "listening";
    id: string;
    difficulty: number;
    question: string;
    correct_answer: string;
    options?: string[] | undefined;
    explanation?: string | undefined;
    points?: number | undefined;
    audio_url?: string | undefined;
}>;
export declare const Quiz: z.ZodObject<{
    id: z.ZodString;
    user_id: z.ZodString;
    language: z.ZodString;
    level: z.ZodEnum<["A1", "A2", "B1", "B2", "C1", "C2"]>;
    topic: z.ZodString;
    questions: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<["multiple_choice", "fill_blank", "translation", "listening"]>;
        question: z.ZodString;
        options: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        correct_answer: z.ZodString;
        explanation: z.ZodOptional<z.ZodString>;
        difficulty: z.ZodNumber;
        points: z.ZodDefault<z.ZodNumber>;
        audio_url: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        type: "multiple_choice" | "fill_blank" | "translation" | "listening";
        id: string;
        difficulty: number;
        question: string;
        correct_answer: string;
        points: number;
        options?: string[] | undefined;
        explanation?: string | undefined;
        audio_url?: string | undefined;
    }, {
        type: "multiple_choice" | "fill_blank" | "translation" | "listening";
        id: string;
        difficulty: number;
        question: string;
        correct_answer: string;
        options?: string[] | undefined;
        explanation?: string | undefined;
        points?: number | undefined;
        audio_url?: string | undefined;
    }>, "many">;
    total_questions: z.ZodNumber;
    difficulty_score: z.ZodOptional<z.ZodNumber>;
    estimated_duration: z.ZodOptional<z.ZodNumber>;
    status: z.ZodDefault<z.ZodEnum<["generated", "in_progress", "completed"]>>;
    created_at: z.ZodDate;
    updated_at: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    status: "completed" | "generated" | "in_progress";
    id: string;
    created_at: Date;
    updated_at: Date;
    user_id: string;
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    language: string;
    topic: string;
    questions: {
        type: "multiple_choice" | "fill_blank" | "translation" | "listening";
        id: string;
        difficulty: number;
        question: string;
        correct_answer: string;
        points: number;
        options?: string[] | undefined;
        explanation?: string | undefined;
        audio_url?: string | undefined;
    }[];
    total_questions: number;
    difficulty_score?: number | undefined;
    estimated_duration?: number | undefined;
}, {
    id: string;
    created_at: Date;
    updated_at: Date;
    user_id: string;
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    language: string;
    topic: string;
    questions: {
        type: "multiple_choice" | "fill_blank" | "translation" | "listening";
        id: string;
        difficulty: number;
        question: string;
        correct_answer: string;
        options?: string[] | undefined;
        explanation?: string | undefined;
        points?: number | undefined;
        audio_url?: string | undefined;
    }[];
    total_questions: number;
    status?: "completed" | "generated" | "in_progress" | undefined;
    difficulty_score?: number | undefined;
    estimated_duration?: number | undefined;
}>;
export declare const CreateQuizData: z.ZodObject<{
    user_id: z.ZodString;
    language: z.ZodString;
    level: z.ZodEnum<["A1", "A2", "B1", "B2", "C1", "C2"]>;
    topic: z.ZodString;
    questions: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        type: z.ZodEnum<["multiple_choice", "fill_blank", "translation", "listening"]>;
        question: z.ZodString;
        options: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        correct_answer: z.ZodString;
        explanation: z.ZodOptional<z.ZodString>;
        difficulty: z.ZodNumber;
        points: z.ZodDefault<z.ZodNumber>;
        audio_url: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        type: "multiple_choice" | "fill_blank" | "translation" | "listening";
        id: string;
        difficulty: number;
        question: string;
        correct_answer: string;
        points: number;
        options?: string[] | undefined;
        explanation?: string | undefined;
        audio_url?: string | undefined;
    }, {
        type: "multiple_choice" | "fill_blank" | "translation" | "listening";
        id: string;
        difficulty: number;
        question: string;
        correct_answer: string;
        options?: string[] | undefined;
        explanation?: string | undefined;
        points?: number | undefined;
        audio_url?: string | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    user_id: string;
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    language: string;
    topic: string;
    questions: {
        type: "multiple_choice" | "fill_blank" | "translation" | "listening";
        id: string;
        difficulty: number;
        question: string;
        correct_answer: string;
        points: number;
        options?: string[] | undefined;
        explanation?: string | undefined;
        audio_url?: string | undefined;
    }[];
}, {
    user_id: string;
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    language: string;
    topic: string;
    questions: {
        type: "multiple_choice" | "fill_blank" | "translation" | "listening";
        id: string;
        difficulty: number;
        question: string;
        correct_answer: string;
        options?: string[] | undefined;
        explanation?: string | undefined;
        points?: number | undefined;
        audio_url?: string | undefined;
    }[];
}>;
export declare const QuizGenerationParams: z.ZodObject<{
    language: z.ZodString;
    level: z.ZodEnum<["A1", "A2", "B1", "B2", "C1", "C2"]>;
    topic: z.ZodString;
    question_count: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    language: string;
    topic: string;
    question_count: number;
}, {
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    language: string;
    topic: string;
    question_count?: number | undefined;
}>;
export type Quiz = z.infer<typeof Quiz>;
export type CreateQuizData = z.infer<typeof CreateQuizData>;
export type QuizQuestion = z.infer<typeof QuizQuestion>;
export type QuizGenerationParams = z.infer<typeof QuizGenerationParams>;
export type CEFRLevel = z.infer<typeof CEFRLevel>;
export type QuizStatus = z.infer<typeof QuizStatus>;
export declare class QuizModel {
    /**
     * Create a new quiz
     */
    static create(data: CreateQuizData): Promise<Quiz>;
    /**
     * Find quiz by ID
     */
    static findById(id: string): Promise<Quiz | null>;
    /**
     * Find quizzes by user ID
     */
    static findByUserId(userId: string, options?: {
        limit?: number;
        offset?: number;
        language?: string;
        level?: CEFRLevel;
        topic?: string;
        status?: QuizStatus;
    }): Promise<Quiz[]>;
    /**
     * Update quiz status
     */
    static updateStatus(id: string, status: QuizStatus): Promise<Quiz | null>;
    /**
     * Delete a quiz
     */
    static delete(id: string): Promise<boolean>;
    /**
     * Generate quiz questions (mock implementation)
     * In production, this would integrate with AI service or question bank
     */
    static generateQuestions(params: QuizGenerationParams): QuizQuestion[];
    /**
     * Get difficulty range for CEFR level
     */
    private static getDifficultyForLevel;
    /**
     * Validate quiz data
     */
    static validate(data: any): CreateQuizData;
    /**
     * Validate quiz generation parameters
     */
    static validateGenerationParams(data: any): QuizGenerationParams;
}
//# sourceMappingURL=quiz.d.ts.map