export const up = (pgm) => {
    // Create users table
    pgm.createTable('users', {
        id: {
            type: 'uuid',
            primaryKey: true,
            default: pgm.func('gen_random_uuid()'),
        },
        email: {
            type: 'varchar(255)',
            notNull: true,
            unique: true,
        },
        password_hash: {
            type: 'varchar(255)',
            notNull: true,
        },
        created_at: {
            type: 'timestamp with time zone',
            notNull: true,
            default: pgm.func('NOW()'),
        },
        updated_at: {
            type: 'timestamp with time zone',
            notNull: true,
            default: pgm.func('NOW()'),
        },
    });
    // Create index on email for faster lookups
    pgm.createIndex('users', 'email', { unique: true });
};
export const down = (pgm) => {
    pgm.dropTable('users');
};
//# sourceMappingURL=001_create_users.js.map