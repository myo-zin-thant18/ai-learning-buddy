export const up = (pgm) => {
    // Create quiz_attempts table
    pgm.createTable('quiz_attempts', {
        id: {
            type: 'uuid',
            default: pgm.func('gen_random_uuid()'),
            primaryKey: true,
        },
        user_id: {
            type: 'uuid',
            notNull: true,
            references: 'users(id)',
            onDelete: 'CASCADE',
        },
        quiz_id: {
            type: 'uuid',
            notNull: true,
            references: 'quizzes(id)',
            onDelete: 'CASCADE',
        },
        answers: {
            type: 'jsonb',
            notNull: true,
            comment: 'Array of user answers with question_id, selected_answer, time_taken',
        },
        score: {
            type: 'integer',
            notNull: true,
            default: 0,
            comment: 'Number of correct answers',
        },
        total_questions: {
            type: 'integer',
            notNull: true,
            comment: 'Total questions in the quiz',
        },
        correct_answers: {
            type: 'integer',
            notNull: true,
            default: 0,
            comment: 'Number of correct answers (same as score)',
        },
        percentage: {
            type: 'decimal(5,2)',
            comment: 'Score as percentage (0.00 - 100.00)',
        },
        time_taken: {
            type: 'integer',
            comment: 'Total time taken in seconds',
        },
        started_at: {
            type: 'timestamptz',
            notNull: true,
            default: pgm.func('now()'),
        },
        completed_at: {
            type: 'timestamptz',
            comment: 'When the attempt was completed',
        },
        status: {
            type: 'varchar(20)',
            notNull: true,
            default: 'in_progress',
            comment: 'in_progress, completed, abandoned',
        },
        created_at: {
            type: 'timestamptz',
            default: pgm.func('now()'),
        },
        updated_at: {
            type: 'timestamptz',
            default: pgm.func('now()'),
        },
    });
    // Create indexes
    pgm.createIndex('quiz_attempts', 'user_id');
    pgm.createIndex('quiz_attempts', 'quiz_id');
    pgm.createIndex('quiz_attempts', 'status');
    pgm.createIndex('quiz_attempts', 'started_at');
    pgm.createIndex('quiz_attempts', 'completed_at');
    pgm.createIndex('quiz_attempts', ['user_id', 'started_at']);
    pgm.createIndex('quiz_attempts', ['quiz_id', 'user_id']);
    // Add constraints
    pgm.addConstraint('quiz_attempts', 'check_status', {
        check: "status IN ('in_progress', 'completed', 'abandoned')",
    });
    pgm.addConstraint('quiz_attempts', 'check_score', {
        check: 'score >= 0 AND score <= total_questions',
    });
    pgm.addConstraint('quiz_attempts', 'check_percentage', {
        check: 'percentage >= 0.00 AND percentage <= 100.00',
    });
    // Note: Partial unique constraint not supported by node-pg-migrate
    // Alternative: handle this logic in application layer
    pgm.createIndex('quiz_attempts', ['user_id', 'quiz_id', 'status']);
};
export const down = (pgm) => {
    pgm.dropTable('quiz_attempts');
};
//# sourceMappingURL=006_create_quiz_attempts.js.map