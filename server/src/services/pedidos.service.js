import * as pedidosRepositorio from '../repositories/pedidos.repository.js';
import * as produtosRepositorio from '../repositories/produtos.repository.js';
import { AppError } from '../utils/AppError.js';

const MENSAGEM_NAO_ENCONTRADO = 'Pedido não encontrado.';

// Transições permitidas. Mudanças de estado são validadas aqui, não só na UI.
const TRANSICOES = {
  pendente: ['confirmado', 'cancelado'],
  confirmado: ['entregue', 'cancelado'],
  entregue: [],
  cancelado: [],
};

// Somas em cêntimos (inteiros) para evitar erros de vírgula flutuante.
function paraCentimos(valor) {
  return Math.round(Number(valor) * 100);
}

// Cria um pedido por vendedor a partir do carrinho. Preços e total vêm da BD, nunca do cliente.
export async function criarPedidos(compradorId, itens) {
  const idsPedidos = await pedidosRepositorio.transacao(async (cliente) => {
    const produtos = await produtosRepositorio.bloquearPorIds(
      cliente,
      itens.map((item) => item.produtoId)
    );
    const porId = new Map(produtos.map((produto) => [produto.id, produto]));

    const linhas = itens.map((item) => {
      const produto = porId.get(item.produtoId);
      if (!produto || !produto.ativo) {
        throw new AppError('Um dos produtos não está disponível.', 400, {
          itens: `O produto ${item.produtoId} não está disponível.`,
        });
      }
      if (produto.quantidade_disponivel < item.quantidade) {
        throw new AppError('Stock insuficiente para um dos produtos.', 409, {
          itens: `Stock insuficiente para «${produto.nome}». Disponível: ${produto.quantidade_disponivel}.`,
        });
      }
      return { produto, quantidade: item.quantidade };
    });

    // Um pedido por vendedor: o estado de cada pedido pertence a um só dono.
    const porVendedor = new Map();
    for (const linha of linhas) {
      const grupo = porVendedor.get(linha.produto.vendedor_id) ?? [];
      grupo.push(linha);
      porVendedor.set(linha.produto.vendedor_id, grupo);
    }

    const criados = [];
    for (const grupo of porVendedor.values()) {
      const totalCentimos = grupo.reduce(
        (soma, { produto, quantidade }) => soma + paraCentimos(produto.preco_kz) * quantidade,
        0
      );
      const pedidoId = await pedidosRepositorio.criarPedido(cliente, {
        compradorId,
        totalKz: totalCentimos / 100,
      });
      for (const { produto, quantidade } of grupo) {
        await pedidosRepositorio.inserirItem(cliente, {
          pedidoId,
          produtoId: produto.id,
          quantidade,
          precoUnitarioKz: produto.preco_kz,
        });
        await produtosRepositorio.ajustarStock(cliente, produto.id, -quantidade);
      }
      criados.push(pedidoId);
    }
    return criados;
  });

  return Promise.all(idsPedidos.map((id) => pedidosRepositorio.encontrarPorId(id)));
}

export function listarDoComprador(compradorId) {
  return pedidosRepositorio.listarDoComprador(compradorId);
}

export function listarDoVendedor(vendedorId) {
  return pedidosRepositorio.listarDoVendedor(vendedorId);
}

async function obterPedidoBloqueado(cliente, id) {
  const pedido = await pedidosRepositorio.bloquearPedido(cliente, id);
  if (!pedido) {
    throw new AppError(MENSAGEM_NAO_ENCONTRADO, 404);
  }
  return pedido;
}

function validarTransicao(estadoAtual, novoEstado) {
  if (!TRANSICOES[estadoAtual].includes(novoEstado)) {
    throw new AppError(`Não é possível mudar um pedido de «${estadoAtual}» para «${novoEstado}».`, 409);
  }
}

// Repõe no stock as quantidades de um pedido cancelado.
async function devolverStock(cliente, pedidoId) {
  const itens = await pedidosRepositorio.itensDoPedido(cliente, pedidoId);
  for (const item of itens) {
    await produtosRepositorio.ajustarStock(cliente, item.produto_id, item.quantidade);
  }
}

// O comprador só cancela os seus pedidos pendentes. Pedidos alheios respondem 404.
export async function cancelarComoComprador(id, compradorId) {
  await pedidosRepositorio.transacao(async (cliente) => {
    const pedido = await obterPedidoBloqueado(cliente, id);
    if (pedido.comprador_id !== compradorId) {
      throw new AppError(MENSAGEM_NAO_ENCONTRADO, 404);
    }
    if (pedido.estado !== 'pendente') {
      throw new AppError('Só é possível cancelar pedidos pendentes.', 409);
    }
    await devolverStock(cliente, id);
    await pedidosRepositorio.atualizarEstado(cliente, id, 'cancelado');
  });
  return pedidosRepositorio.encontrarPorId(id);
}

// O vendedor só altera pedidos que contêm produtos seus.
export async function mudarEstadoComoVendedor(id, vendedorId, novoEstado) {
  await pedidosRepositorio.transacao(async (cliente) => {
    const pedido = await obterPedidoBloqueado(cliente, id);
    const temProdutos = await pedidosRepositorio.pedidoTemProdutosDoVendedor(cliente, id, vendedorId);
    if (!temProdutos) {
      throw new AppError(MENSAGEM_NAO_ENCONTRADO, 404);
    }
    validarTransicao(pedido.estado, novoEstado);
    if (novoEstado === 'cancelado') {
      await devolverStock(cliente, id);
    }
    await pedidosRepositorio.atualizarEstado(cliente, id, novoEstado);
  });
  return pedidosRepositorio.encontrarPorId(id);
}
