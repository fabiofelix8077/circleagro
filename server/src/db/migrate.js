import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../config/database.js';

const pastaMigracoes = path.join(path.dirname(fileURLToPath(import.meta.url)), 'migrations');

async function migrar() {
  const cliente = await pool.connect();
  try {
    await cliente.query(`
      CREATE TABLE IF NOT EXISTS migracoes (
        nome TEXT PRIMARY KEY,
        aplicada_em TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);

    const ficheiros = (await readdir(pastaMigracoes)).filter((f) => f.endsWith('.sql')).sort();
    const { rows } = await cliente.query('SELECT nome FROM migracoes');
    const aplicadas = new Set(rows.map((r) => r.nome));

    for (const ficheiro of ficheiros) {
      if (aplicadas.has(ficheiro)) continue;

      const sql = await readFile(path.join(pastaMigracoes, ficheiro), 'utf8');
      await cliente.query('BEGIN');
      try {
        await cliente.query(sql);
        await cliente.query('INSERT INTO migracoes (nome) VALUES ($1)', [ficheiro]);
        await cliente.query('COMMIT');
        console.log(`Migração aplicada: ${ficheiro}`);
      } catch (err) {
        await cliente.query('ROLLBACK');
        throw err;
      }
    }

    console.log('Migrações concluídas.');
  } finally {
    cliente.release();
    await pool.end();
  }
}

migrar().catch((err) => {
  console.error('Falha nas migrações:', err);
  process.exitCode = 1;
});
