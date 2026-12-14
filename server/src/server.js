import app from './app.js';
import { env } from './config/env.js';
import { pool } from './config/database.js';

const servidor = app.listen(env.porta, '0.0.0.0', () => {
  console.log(`API Circle-Agro a correr em http://localhost:${env.porta}`);
});

function encerrar() {
  servidor.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', encerrar);
process.on('SIGTERM', encerrar);
