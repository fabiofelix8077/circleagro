import pg from 'pg';
import { env } from './env.js';

if (!env.databaseUrl) {
  throw new Error('DATABASE_URL não está definido. Defina-o no .env da raiz do projeto (ver server/.env.example).');
}

export const pool = new pg.Pool({ connectionString: env.databaseUrl });

pool.on('error', (err) => {
  console.error('Erro inesperado no pool PostgreSQL:', err);
});
