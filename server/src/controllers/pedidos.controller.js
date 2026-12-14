import * as pedidosServico from '../services/pedidos.service.js';
import { assincrono } from '../utils/assincrono.js';
import { AppError } from '../utils/AppError.js';

// Converte o id da rota num inteiro positivo; caso contrário responde 404 sem chegar à BD.
function obterId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
    throw new AppError('Pedido não encontrado.', 404);
  }
  return id;
}

// O corpo já foi validado e normalizado por `validarCriacaoPedido` (array de itens).
export const criar = assincrono(async (req, res) => {
  const pedidos = await pedidosServico.criarPedidos(req.utilizador.id, req.body);
  res.status(201).json({ pedidos });
});

export const listarComprador = assincrono(async (req, res) => {
  const pedidos = await pedidosServico.listarDoComprador(req.utilizador.id);
  res.json({ pedidos });
});

export const listarVendedor = assincrono(async (req, res) => {
  const pedidos = await pedidosServico.listarDoVendedor(req.utilizador.id);
  res.json({ pedidos });
});

export const cancelar = assincrono(async (req, res) => {
  const pedido = await pedidosServico.cancelarComoComprador(obterId(req), req.utilizador.id);
  res.json({ pedido });
});

export const mudarEstado = assincrono(async (req, res) => {
  const pedido = await pedidosServico.mudarEstadoComoVendedor(
    obterId(req),
    req.utilizador.id,
    req.body.estado
  );
  res.json({ pedido });
});
