export async function up(pgm) {
    // Create chat_sessions table
    pgm.createTable('chat_sessions', {
        id: {
            type: 'uuid',
            primaryKey: true,
            default: pgm.func('gen_random_uuid()'),
        },
        user_id: {
            type: 'uuid',
            notNull: true,
            references: 'users(id)',
            onDelete: 'CASCADE',
        },
        language: {
            type: 'varchar(2)',
            notNull: true,
            comment: 'ISO 639-1 language code',
        },
        topic: {
            type: 'varchar(100)',
            notNull: true,
            comment: 'Conversation topic',
        },
        difficulty: {
            type: 'varchar(2)',
            notNull: true,
            check: "difficulty IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')",
            comment: 'CEFR difficulty level',
        },
        context: {
            type: 'jsonb',
            notNull: true,
            default: '{}',
            comment: 'Session context and metadata',
        },
        status: {
            type: 'varchar(20)',
            notNull: true,
            default: 'active',
            check: "status IN ('active', 'completed', 'abandoned')",
            comment: 'Session status',
        },
        message_count: {
            type: 'integer',
            notNull: true,
            default: 0,
            comment: 'Number of messages in session',
        },
        started_at: {
            type: 'timestamp with time zone',
            notNull: true,
            default: pgm.func('CURRENT_TIMESTAMP'),
            comment: 'When the session started',
        },
        ended_at: {
            type: 'timestamp with time zone',
            comment: 'When the session ended',
        },
        created_at: {
            type: 'timestamp with time zone',
            notNull: true,
            default: pgm.func('CURRENT_TIMESTAMP'),
        },
        updated_at: {
            type: 'timestamp with time zone',
            notNull: true,
            default: pgm.func('CURRENT_TIMESTAMP'),
        },
    });
    // Create indexes
    pgm.createIndex('chat_sessions', 'user_id');
    pgm.createIndex('chat_sessions', 'status');
    pgm.createIndex('chat_sessions', 'language');
    pgm.createIndex('chat_sessions', ['user_id', 'status']);
    pgm.createIndex('chat_sessions', ['user_id', 'started_at']);
    pgm.createIndex('chat_sessions', 'started_at');
    // Create trigger to auto-update updated_at
    pgm.createTrigger('chat_sessions', 'update_chat_sessions_updated_at', {
        when: 'BEFORE',
        operation: 'UPDATE',
        function: 'update_updated_at_column',
    });
}
export async function down(pgm) {
    // Drop trigger
    pgm.dropTrigger('chat_sessions', 'update_chat_sessions_updated_at');
    // Drop table (indexes will be dropped automatically)
    pgm.dropTable('chat_sessions');
}
//# sourceMappingURL=003_create_chat_sessions.js.map