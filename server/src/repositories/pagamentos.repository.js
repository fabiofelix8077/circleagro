import { pool } from '../config/database.js';

const COLUNAS = 'id, pedido_id, estado, valor_kz, referencia, id_externo, criado_em, atualizado_em';

export async function criar({ pedidoId, valorKz, referencia }) {
  const { rows } = await pool.query(
    `INSERT INTO pagamentos (pedido_id, valor_kz, referencia)
     VALUES ($1, $2, $3)
     RETURNING ${COLUNAS}`,
    [pedidoId, valorKz, referencia]
  );
  return rows[0];
}

export async function encontrarPorId(id) {
  const { rows } = await pool.query(`SELECT ${COLUNAS} FROM pagamentos WHERE id = $1`, [id]);
  return rows[0] ?? null;
}

export async function listarDoPedido(pedidoId) {
  const { rows } = await pool.query(
    `SELECT ${COLUNAS} FROM pagamentos WHERE pedido_id = $1 ORDER BY criado_em DESC, id DESC`,
    [pedidoId]
  );
  return rows;
}

export async function atualizarEstado(id, estado) {
  await pool.query(
    'UPDATE pagamentos SET estado = $2, atualizado_em = now() WHERE id = $1',
    [id, estado]
  );
}
