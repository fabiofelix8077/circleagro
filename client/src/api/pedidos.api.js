import { pedir } from './httpClient.js';

// Cria um pedido por vendedor a partir do carrinho. Devolve { pedidos }.
export function criarPedidos(itens) {
  return pedir('/pedidos', { metodo: 'POST', corpo: { itens } });
}

export function listarMeusPedidos() {
  return pedir('/pedidos');
}

export function listarEncomendas() {
  return pedir('/pedidos/encomendas');
}

export function cancelarPedido(id) {
  return pedir(`/pedidos/${id}/cancelar`, { metodo: 'PATCH' });
}

export function iniciarPagamento(pedidoId) {
  return pedir('/pagamentos', { metodo: 'POST', corpo: { pedidoId } });
}

export function mudarEstadoPedido(id, estado) {
  return pedir(`/pedidos/${id}/estado`, { metodo: 'PATCH', corpo: { estado } });
}
