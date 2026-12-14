import { pool } from '../config/database.js';

// Executa `fn` dentro de uma transação. Qualquer erro faz ROLLBACK e volta a lançar.
export async function transacao(fn) {
  const cliente = await pool.connect();
  try {
    await cliente.query('BEGIN');
    const resultado = await fn(cliente);
    await cliente.query('COMMIT');
    return resultado;
  } catch (err) {
    await cliente.query('ROLLBACK');
    throw err;
  } finally {
    cliente.release();
  }
}

// Um pedido com os seus itens num único JSON. Os itens trazem o vendedor para a autorização.
const SELECT_PEDIDO = `
  SELECT pd.id, pd.comprador_id, pd.estado, pd.total_kz, pd.criado_em,
    COALESCE(
      json_agg(
        json_build_object(
          'produto_id', ip.produto_id,
          'nome', pr.nome,
          'unidade', pr.unidade,
          'vendedor_id', pr.vendedor_id,
          'quantidade', ip.quantidade,
          'preco_unitario_kz', ip.preco_unitario_kz
        ) ORDER BY ip.id
      ) FILTER (WHERE ip.id IS NOT NULL),
      '[]'
    ) AS itens
  FROM pedidos pd
  LEFT JOIN itens_pedido ip ON ip.pedido_id = pd.id
  LEFT JOIN produtos pr ON pr.id = ip.produto_id
`;

async function listar(executor, condicao, valores) {
  const { rows } = await executor.query(
    `${SELECT_PEDIDO} WHERE ${condicao} GROUP BY pd.id ORDER BY pd.criado_em DESC, pd.id DESC`,
    valores
  );
  return rows;
}

export async function encontrarPorId(id, cliente = pool) {
  const linhas = await listar(cliente, 'pd.id = $1', [id]);
  return linhas[0] ?? null;
}

export function listarDoComprador(compradorId) {
  return listar(pool, 'pd.comprador_id = $1', [compradorId]);
}

// Pedidos que contêm pelo menos um produto do vendedor.
export function listarDoVendedor(vendedorId) {
  return listar(
    pool,
    'pd.id IN (SELECT ip2.pedido_id FROM itens_pedido ip2 JOIN produtos p2 ON p2.id = ip2.produto_id WHERE p2.vendedor_id = $1)',
    [vendedorId]
  );
}

export async function criarPedido(cliente, { compradorId, totalKz }) {
  const { rows } = await cliente.query(
    'INSERT INTO pedidos (comprador_id, total_kz) VALUES ($1, $2) RETURNING id',
    [compradorId, totalKz]
  );
  return rows[0].id;
}

export async function inserirItem(cliente, { pedidoId, produtoId, quantidade, precoUnitarioKz }) {
  await cliente.query(
    'INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario_kz) VALUES ($1, $2, $3, $4)',
    [pedidoId, produtoId, quantidade, precoUnitarioKz]
  );
}

// Bloqueia o pedido até ao fim da transação, para que duas mudanças de estado não se cruzem.
export async function bloquearPedido(cliente, id) {
  const { rows } = await cliente.query(
    'SELECT id, comprador_id, estado FROM pedidos WHERE id = $1 FOR UPDATE',
    [id]
  );
  return rows[0] ?? null;
}

export async function atualizarEstado(cliente, id, estado) {
  await cliente.query('UPDATE pedidos SET estado = $2 WHERE id = $1', [id, estado]);
}

export async function itensDoPedido(cliente, pedidoId) {
  const { rows } = await cliente.query(
    'SELECT produto_id, quantidade FROM itens_pedido WHERE pedido_id = $1',
    [pedidoId]
  );
  return rows;
}

// Confirma que o pedido contém pelo menos um produto do vendedor indicado.
export async function pedidoTemProdutosDoVendedor(cliente, pedidoId, vendedorId) {
  const { rowCount } = await cliente.query(
    `SELECT 1 FROM itens_pedido ip JOIN produtos p ON p.id = ip.produto_id
     WHERE ip.pedido_id = $1 AND p.vendedor_id = $2 LIMIT 1`,
    [pedidoId, vendedorId]
  );
  return rowCount > 0;
}
