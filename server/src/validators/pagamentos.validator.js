import { AppError } from '../utils/AppError.js';

const MAXIMO_ID = 2147483647; // limite de INTEGER no PostgreSQL

// Valida o corpo de POST /pagamentos. Só aceita o id do pedido; o valor vem da BD.
export function validarInicio(corpo = {}) {
  const pedidoId = Number(corpo.pedidoId);
  if (!Number.isInteger(pedidoId) || pedidoId <= 0 || pedidoId > MAXIMO_ID) {
    throw new AppError('Dados inválidos.', 400, { pedidoId: 'Indique um pedido válido.' });
  }
  return { pedidoId };
}

// Valida o id do pedido da rota GET /pagamentos/pedido/:id.
export function validarIdPedido(valor) {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0 || id > MAXIMO_ID) {
    throw new AppError('Pedido não encontrado.', 404);
  }
  return id;
}
