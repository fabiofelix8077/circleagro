import * as pagamentosServico from '../services/pagamentos.service.js';
import { assincrono } from '../utils/assincrono.js';
import { validarIdPedido } from '../validators/pagamentos.validator.js';

export const iniciar = assincrono(async (req, res) => {
  const pagamento = await pagamentosServico.iniciarPagamento(req.utilizador.id, req.body.pedidoId);
  res.status(201).json({ pagamento });
});

export const listarDoPedido = assincrono(async (req, res) => {
  const pedidoId = validarIdPedido(req.params.id);
  const pagamentos = await pagamentosServico.listarDoPedido(req.utilizador.id, pedidoId);
  res.json({ pagamentos });
});
