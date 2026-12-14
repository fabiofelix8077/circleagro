import { pool } from '../config/database.js';

// Colunas expostas pela API. A palavra-passe (hash) só é lida no login.
const COLUNAS_PUBLICAS = 'id, nome, email, telefone, papel, provincia, municipio, criado_em';

export async function criar({ nome, email, telefone, palavraPasseHash, papel, provincia, municipio }) {
  const { rows } = await pool.query(
    `INSERT INTO utilizadores (nome, email, telefone, palavra_passe_hash, papel, provincia, municipio)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING ${COLUNAS_PUBLICAS}`,
    [nome, email, telefone, palavraPasseHash, papel, provincia, municipio]
  );
  return rows[0];
}

export async function encontrarPorEmail(email) {
  const { rows } = await pool.query(
    `SELECT ${COLUNAS_PUBLICAS}, palavra_passe_hash FROM utilizadores WHERE email = $1`,
    [email]
  );
  return rows[0] ?? null;
}

export async function encontrarPorId(id) {
  const { rows } = await pool.query(
    `SELECT ${COLUNAS_PUBLICAS} FROM utilizadores WHERE id = $1`,
    [id]
  );
  return rows[0] ?? null;
}
