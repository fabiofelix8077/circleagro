import { randomUUID } from 'node:crypto';
import * as pedidosRepositorio from '../repositories/pedidos.repository.js';
import * as pagamentosRepositorio from '../repositories/pagamentos.repository.js';
import * as paypay from './integracoes/paypay.adaptador.js';
import { AppError } from '../utils/AppError.js';

const MENSAGEM_PEDIDO_NAO_ENCONTRADO = 'Pedido não encontrado.';

// Inicia um pagamento para um pedido do comprador. O valor vem da BD (total do pedido),
// nunca do cliente. Só pedidos pendentes podem ser pagos.
// `adaptador` é injetável para testes; em produção usa o adaptador PayPay real.
export async function iniciarPagamento(compradorId, pedidoId, adaptador = paypay) {
  const pedido = await pedidosRepositorio.encontrarPorId(pedidoId);
  if (!pedido || pedido.comprador_id !== compradorId) {
    throw new AppError(MENSAGEM_PEDIDO_NAO_ENCONTRADO, 404);
  }
  if (pedido.estado !== 'pendente') {
    throw new AppError('Só é possível pagar pedidos pendentes.', 409);
  }

  const pagamento = await pagamentosRepositorio.criar({
    pedidoId,
    valorKz: pedido.total_kz,
    referencia: randomUUID(),
  });

  try {
    await adaptador.iniciarPagamento({ pagamento, pedido });
  } catch (err) {
    // Nunca deixar um pagamento 'pendente' sem resposta: marca como falhou e relança.
    await pagamentosRepositorio.atualizarEstado(pagamento.id, 'falhou');
    throw err;
  }

  return pagamentosRepositorio.encontrarPorId(pagamento.id);
}

// Lista os pagamentos de um pedido do próprio comprador.
export async function listarDoPedido(compradorId, pedidoId) {
  const pedido = await pedidosRepositorio.encontrarPorId(pedidoId);
  if (!pedido || pedido.comprador_id !== compradorId) {
    throw new AppError(MENSAGEM_PEDIDO_NAO_ENCONTRADO, 404);
  }
  return pagamentosRepositorio.listarDoPedido(pedidoId);
}
