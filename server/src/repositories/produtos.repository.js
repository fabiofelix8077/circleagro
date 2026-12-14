import { pool } from '../config/database.js';

// Colunas devolvidas pela API. `vendedor_id` identifica o dono e é usado na autorização.
const COLUNAS = `
  p.id, p.vendedor_id, p.nome, p.categoria, p.descricao, p.unidade,
  p.preco_kz, p.quantidade_disponivel, p.provincia, p.ativo, p.criado_em
`;

export async function listarAtivos({ categoria, provincia, precoMin, precoMax, pesquisa }) {
  const condicoes = ['p.ativo = TRUE'];
  const valores = [];

  if (categoria) {
    valores.push(categoria);
    condicoes.push(`p.categoria = $${valores.length}`);
  }
  if (provincia) {
    valores.push(provincia);
    condicoes.push(`p.provincia = $${valores.length}`);
  }
  if (precoMin !== undefined) {
    valores.push(precoMin);
    condicoes.push(`p.preco_kz >= $${valores.length}`);
  }
  if (precoMax !== undefined) {
    valores.push(precoMax);
    condicoes.push(`p.preco_kz <= $${valores.length}`);
  }
  if (pesquisa) {
    valores.push(`%${pesquisa}%`);
    condicoes.push(`(p.nome ILIKE $${valores.length} OR p.descricao ILIKE $${valores.length})`);
  }

  const { rows } = await pool.query(
    `SELECT ${COLUNAS} FROM produtos p WHERE ${condicoes.join(' AND ')} ORDER BY p.criado_em DESC`,
    valores
  );
  return rows;
}

export async function listarDoVendedor(vendedorId) {
  const { rows } = await pool.query(
    `SELECT ${COLUNAS} FROM produtos p WHERE p.vendedor_id = $1 ORDER BY p.criado_em DESC`,
    [vendedorId]
  );
  return rows;
}

export async function encontrarPorId(id) {
  const { rows } = await pool.query(`SELECT ${COLUNAS} FROM produtos p WHERE p.id = $1`, [id]);
  return rows[0] ?? null;
}

export async function criar(dados) {
  const { rows } = await pool.query(
    `INSERT INTO produtos
       (vendedor_id, nome, categoria, descricao, unidade, preco_kz, quantidade_disponivel, provincia)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id`,
    [
      dados.vendedorId,
      dados.nome,
      dados.categoria,
      dados.descricao,
      dados.unidade,
      dados.precoKz,
      dados.quantidadeDisponivel,
      dados.provincia,
    ]
  );
  return encontrarPorId(rows[0].id);
}

export async function atualizar(id, dados) {
  await pool.query(
    `UPDATE produtos SET
       nome = $2, categoria = $3, descricao = $4, unidade = $5,
       preco_kz = $6, quantidade_disponivel = $7, provincia = $8, ativo = $9
     WHERE id = $1`,
    [
      id,
      dados.nome,
      dados.categoria,
      dados.descricao,
      dados.unidade,
      dados.precoKz,
      dados.quantidadeDisponivel,
      dados.provincia,
      dados.ativo,
    ]
  );
  return encontrarPorId(id);
}

export async function desativar(id) {
  await pool.query('UPDATE produtos SET ativo = FALSE WHERE id = $1', [id]);
}

// Bloqueia as linhas dos produtos até ao fim da transação. A ordem por id evita deadlocks
// quando dois pedidos tocam nos mesmos produtos.
export async function bloquearPorIds(cliente, ids) {
  const { rows } = await cliente.query(
    `SELECT ${COLUNAS} FROM produtos p WHERE p.id = ANY($1::int[]) ORDER BY p.id FOR UPDATE OF p`,
    [ids]
  );
  return rows;
}

export async function ajustarStock(cliente, id, delta) {
  await cliente.query(
    'UPDATE produtos SET quantidade_disponivel = quantidade_disponivel + $2 WHERE id = $1',
    [id, delta]
  );
}
