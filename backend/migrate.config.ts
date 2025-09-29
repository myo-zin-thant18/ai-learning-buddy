import 'dotenv/config';

export default {
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  database: process.env.DATABASE_NAME || 'ai_language_learning',
  user: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'password',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  'migrations-table': 'pgmigrations',
  dir: 'src/db/migrations',
  'migrations-file-language': 'ts',
  'create-schema': true,
};
