export async function up(pgm) {
    // Create learner_profiles table
    pgm.createTable('learner_profiles', {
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
            unique: true, // One profile per user
        },
        target_languages: {
            type: 'jsonb',
            notNull: true,
            comment: 'Array of ISO 639-1 language codes the user wants to learn',
        },
        level: {
            type: 'varchar(2)',
            notNull: true,
            check: "level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')",
            comment: 'CEFR level of the user',
        },
        goals: {
            type: 'text',
            notNull: true,
            comment: 'User learning goals and objectives',
        },
        preferences: {
            type: 'jsonb',
            notNull: true,
            default: '{}',
            comment: 'User preferences for learning style, topics, etc.',
        },
        availability: {
            type: 'jsonb',
            notNull: true,
            default: '{}',
            comment: 'User availability schedule for matching',
        },
        timezone: {
            type: 'varchar(50)',
            notNull: true,
            default: 'UTC',
            comment: 'User timezone for scheduling',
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
    pgm.createIndex('learner_profiles', 'user_id');
    pgm.createIndex('learner_profiles', 'target_languages', { method: 'gin' });
    pgm.createIndex('learner_profiles', 'level');
    pgm.createIndex('learner_profiles', 'created_at');
    // Create trigger to auto-update updated_at
    pgm.sql(`
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = CURRENT_TIMESTAMP;
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `);
    pgm.createTrigger('learner_profiles', 'update_learner_profiles_updated_at', {
        when: 'BEFORE',
        operation: 'UPDATE',
        function: 'update_updated_at_column',
    });
}
export async function down(pgm) {
    // Drop trigger and function
    pgm.dropTrigger('learner_profiles', 'update_learner_profiles_updated_at');
    pgm.dropFunction('update_updated_at_column', []);
    // Drop table (indexes will be dropped automatically)
    pgm.dropTable('learner_profiles');
}
//# sourceMappingURL=002_create_learner_profiles.js.map