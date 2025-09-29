import { z } from 'zod';
export declare const AttemptStatus: z.ZodEnum<["in_progress", "completed", "abandoned"]>;
export declare const QuizAnswer: z.ZodObject<{
    question_id: z.ZodString;
    selected_answer: z.ZodString;
    time_taken: z.ZodNumber;
    is_correct: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    question_id: string;
    selected_answer: string;
    time_taken: number;
    is_correct?: boolean | undefined;
}, {
    question_id: string;
    selected_answer: string;
    time_taken: number;
    is_correct?: boolean | undefined;
}>;
export declare const QuizAttempt: z.ZodObject<{
    id: z.ZodString;
    user_id: z.ZodString;
    quiz_id: z.ZodString;
    answers: z.ZodArray<z.ZodObject<{
        question_id: z.ZodString;
        selected_answer: z.ZodString;
        time_taken: z.ZodNumber;
        is_correct: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        question_id: string;
        selected_answer: string;
        time_taken: number;
        is_correct?: boolean | undefined;
    }, {
        question_id: string;
        selected_answer: string;
        time_taken: number;
        is_correct?: boolean | undefined;
    }>, "many">;
    score: z.ZodNumber;
    total_questions: z.ZodNumber;
    correct_answers: z.ZodNumber;
    percentage: z.ZodOptional<z.ZodNumber>;
    time_taken: z.ZodOptional<z.ZodNumber>;
    started_at: z.ZodDate;
    completed_at: z.ZodOptional<z.ZodDate>;
    status: z.ZodDefault<z.ZodEnum<["in_progress", "completed", "abandoned"]>>;
    created_at: z.ZodDate;
    updated_at: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    status: "completed" | "abandoned" | "in_progress";
    id: string;
    created_at: Date;
    updated_at: Date;
    user_id: string;
    started_at: Date;
    total_questions: number;
    quiz_id: string;
    answers: {
        question_id: string;
        selected_answer: string;
        time_taken: number;
        is_correct?: boolean | undefined;
    }[];
    score: number;
    correct_answers: number;
    time_taken?: number | undefined;
    percentage?: number | undefined;
    completed_at?: Date | undefined;
}, {
    id: string;
    created_at: Date;
    updated_at: Date;
    user_id: string;
    started_at: Date;
    total_questions: number;
    quiz_id: string;
    answers: {
        question_id: string;
        selected_answer: string;
        time_taken: number;
        is_correct?: boolean | undefined;
    }[];
    score: number;
    correct_answers: number;
    status?: "completed" | "abandoned" | "in_progress" | undefined;
    time_taken?: number | undefined;
    percentage?: number | undefined;
    completed_at?: Date | undefined;
}>;
export declare const CreateQuizAttemptData: z.ZodObject<{
    user_id: z.ZodString;
    quiz_id: z.ZodString;
    answers: z.ZodDefault<z.ZodArray<z.ZodObject<{
        question_id: z.ZodString;
        selected_answer: z.ZodString;
        time_taken: z.ZodNumber;
        is_correct: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        question_id: string;
        selected_answer: string;
        time_taken: number;
        is_correct?: boolean | undefined;
    }, {
        question_id: string;
        selected_answer: string;
        time_taken: number;
        is_correct?: boolean | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    user_id: string;
    quiz_id: string;
    answers: {
        question_id: string;
        selected_answer: string;
        time_taken: number;
        is_correct?: boolean | undefined;
    }[];
}, {
    user_id: string;
    quiz_id: string;
    answers?: {
        question_id: string;
        selected_answer: string;
        time_taken: number;
        is_correct?: boolean | undefined;
    }[] | undefined;
}>;
export declare const SubmitQuizData: z.ZodObject<{
    quiz_id: z.ZodString;
    answers: z.ZodArray<z.ZodObject<Omit<{
        question_id: z.ZodString;
        selected_answer: z.ZodString;
        time_taken: z.ZodNumber;
        is_correct: z.ZodOptional<z.ZodBoolean>;
    }, "is_correct">, "strip", z.ZodTypeAny, {
        question_id: string;
        selected_answer: string;
        time_taken: number;
    }, {
        question_id: string;
        selected_answer: string;
        time_taken: number;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    quiz_id: string;
    answers: {
        question_id: string;
        selected_answer: string;
        time_taken: number;
    }[];
}, {
    quiz_id: string;
    answers: {
        question_id: string;
        selected_answer: string;
        time_taken: number;
    }[];
}>;
export declare const QuizSubmissionResult: z.ZodObject<{
    attempt_id: z.ZodString;
    score: z.ZodNumber;
    total_questions: z.ZodNumber;
    correct_answers: z.ZodNumber;
    percentage: z.ZodNumber;
    results: z.ZodArray<z.ZodObject<{
        question_id: z.ZodString;
        selected_answer: z.ZodString;
        time_taken: z.ZodNumber;
        is_correct: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        question_id: string;
        selected_answer: string;
        time_taken: number;
        is_correct?: boolean | undefined;
    }, {
        question_id: string;
        selected_answer: string;
        time_taken: number;
        is_correct?: boolean | undefined;
    }>, "many">;
    time_taken: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    total_questions: number;
    score: number;
    correct_answers: number;
    percentage: number;
    attempt_id: string;
    results: {
        question_id: string;
        selected_answer: string;
        time_taken: number;
        is_correct?: boolean | undefined;
    }[];
    time_taken?: number | undefined;
}, {
    total_questions: number;
    score: number;
    correct_answers: number;
    percentage: number;
    attempt_id: string;
    results: {
        question_id: string;
        selected_answer: string;
        time_taken: number;
        is_correct?: boolean | undefined;
    }[];
    time_taken?: number | undefined;
}>;
export type QuizAttempt = z.infer<typeof QuizAttempt>;
export type CreateQuizAttemptData = z.infer<typeof CreateQuizAttemptData>;
export type QuizAnswer = z.infer<typeof QuizAnswer>;
export type SubmitQuizData = z.infer<typeof SubmitQuizData>;
export type QuizSubmissionResult = z.infer<typeof QuizSubmissionResult>;
export type AttemptStatus = z.infer<typeof AttemptStatus>;
export declare class QuizAttemptModel {
    /**
     * Create a new quiz attempt
     */
    static create(data: CreateQuizAttemptData): Promise<QuizAttempt>;
    /**
     * Find attempt by ID
     */
    static findById(id: string): Promise<QuizAttempt | null>;
    /**
     * Find attempts by user ID
     */
    static findByUserId(userId: string, options?: {
        limit?: number;
        offset?: number;
        status?: AttemptStatus;
    }): Promise<QuizAttempt[]>;
    /**
     * Update attempt with submitted answers and calculate score
     */
    static submitAnswers(attemptId: string, answers: QuizAnswer[], quizQuestions: any[]): Promise<QuizSubmissionResult>;
    /**
     * Find attempt by user and quiz (for checking existing attempts)
     */
    static findByUserAndQuiz(userId: string, quizId: string, status?: AttemptStatus): Promise<QuizAttempt | null>;
    /**
     * Update attempt status
     */
    static updateStatus(id: string, status: AttemptStatus): Promise<QuizAttempt | null>;
    /**
     * Delete an attempt
     */
    static delete(id: string): Promise<boolean>;
    /**
     * Validate creation data
     */
    static validate(data: any): CreateQuizAttemptData;
    /**
     * Validate submission data
     */
    static validateSubmission(data: any): SubmitQuizData;
}
//# sourceMappingURL=quizAttempt.d.ts.map