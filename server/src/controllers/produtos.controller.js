import * as produtosServico from '../services/produtos.service.js';
import { assincrono } from '../utils/assincrono.js';
import { AppError } from '../utils/AppError.js';

// Converte o id da rota num inteiro positivo; caso contrário responde 404 sem chegar à BD.
function obterId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('Produto não encontrado.', 404);
  }
  return id;
}

export const listarCatalogo = assincrono(async (req, res) => {
  const produtos = await produtosServico.listarCatalogo(req.filtros);
  res.json({ produtos });
});

export const obterPublico = assincrono(async (req, res) => {
  const produto = await produtosServico.obterPublico(obterId(req));
  res.json({ produto });
});

export const listarDoVendedor = assincrono(async (req, res) => {
  const produtos = await produtosServico.listarDoVendedor(req.utilizador.id);
  res.json({ produtos });
});

export const criar = assincrono(async (req, res) => {
  const produto = await produtosServico.criar(req.utilizador.id, req.body);
  res.status(201).json({ produto });
});

export const atualizar = assincrono(async (req, res) => {
  const produto = await produtosServico.atualizar(obterId(req), req.utilizador.id, req.body);
  res.json({ produto });
});

export const desativar = assincrono(async (req, res) => {
  await produtosServico.desativar(obterId(req), req.utilizador.id);
  res.status(204).end();
});
