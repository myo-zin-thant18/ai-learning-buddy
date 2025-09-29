export async function up(pgm) {
    // Create chat_messages table
    pgm.createTable('chat_messages', {
        id: {
            type: 'uuid',
            primaryKey: true,
            default: pgm.func('gen_random_uuid()'),
        },
        session_id: {
            type: 'uuid',
            notNull: true,
            references: 'chat_sessions(id)',
            onDelete: 'CASCADE',
        },
        content: {
            type: 'text',
            notNull: true,
            comment: 'Message content',
        },
        type: {
            type: 'varchar(10)',
            notNull: true,
            check: "type IN ('user', 'ai', 'system')",
            comment: 'Message type',
        },
        metadata: {
            type: 'jsonb',
            notNull: true,
            default: '{}',
            comment: 'Message metadata and context',
        },
        status: {
            type: 'varchar(20)',
            notNull: true,
            default: 'sent',
            check: "status IN ('sent', 'delivered', 'processed', 'error')",
            comment: 'Message processing status',
        },
        ai_response: {
            type: 'text',
            comment: 'AI response to user message',
        },
        corrections: {
            type: 'jsonb',
            comment: 'Language corrections and suggestions',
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
    pgm.createIndex('chat_messages', 'session_id');
    pgm.createIndex('chat_messages', 'type');
    pgm.createIndex('chat_messages', 'status');
    pgm.createIndex('chat_messages', ['session_id', 'created_at']);
    pgm.createIndex('chat_messages', 'created_at');
    // Create trigger to auto-update updated_at
    pgm.createTrigger('chat_messages', 'update_chat_messages_updated_at', {
        when: 'BEFORE',
        operation: 'UPDATE',
        function: 'update_updated_at_column',
    });
}
export async function down(pgm) {
    // Drop trigger
    pgm.dropTrigger('chat_messages', 'update_chat_messages_updated_at');
    // Drop table (indexes will be dropped automatically)
    pgm.dropTable('chat_messages');
}
//# sourceMappingURL=004_create_chat_messages.js.map