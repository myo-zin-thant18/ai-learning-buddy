export const up = (pgm) => {
    // Create quizzes table
    pgm.createTable('quizzes', {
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
        language: {
            type: 'varchar(5)',
            notNull: true,
            comment: 'Language code (e.g., en, es, fr)',
        },
        level: {
            type: 'varchar(10)',
            notNull: true,
            comment: 'CEFR level (A1, A2, B1, B2, C1, C2)',
        },
        topic: {
            type: 'varchar(100)',
            notNull: true,
            comment: 'Quiz topic (e.g., travel, business, daily life)',
        },
        questions: {
            type: 'jsonb',
            notNull: true,
            comment: 'Array of quiz questions with answers and metadata',
        },
        total_questions: {
            type: 'integer',
            notNull: true,
            default: 0,
        },
        difficulty_score: {
            type: 'decimal(3,2)',
            comment: 'Calculated difficulty score (1.0 - 5.0)',
        },
        estimated_duration: {
            type: 'integer',
            comment: 'Estimated time to complete in seconds',
        },
        status: {
            type: 'varchar(20)',
            notNull: true,
            default: 'generated',
            comment: 'generated, in_progress, completed',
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
    pgm.createIndex('quizzes', 'user_id');
    pgm.createIndex('quizzes', 'language');
    pgm.createIndex('quizzes', 'level');
    pgm.createIndex('quizzes', 'topic');
    pgm.createIndex('quizzes', 'created_at');
    pgm.createIndex('quizzes', ['user_id', 'created_at']);
    // Add constraints
    pgm.addConstraint('quizzes', 'check_level', {
        check: "level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')",
    });
    pgm.addConstraint('quizzes', 'check_status', {
        check: "status IN ('generated', 'in_progress', 'completed')",
    });
    pgm.addConstraint('quizzes', 'check_total_questions', {
        check: 'total_questions > 0',
    });
};
export const down = (pgm) => {
    pgm.dropTable('quizzes');
};
//# sourceMappingURL=005_create_quizzes.js.map