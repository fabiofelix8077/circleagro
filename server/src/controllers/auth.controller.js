import * as authServico from '../services/auth.service.js';
import { assincrono } from '../utils/assincrono.js';

export const registar = assincrono(async (req, res) => {
  const resultado = await authServico.registar(req.body);
  res.status(201).json(resultado);
});

export const entrar = assincrono(async (req, res) => {
  const resultado = await authServico.entrar(req.body);
  res.json(resultado);
});

export const perfil = assincrono(async (req, res) => {
  const utilizador = await authServico.obterPerfil(req.utilizador.id);
  res.json({ utilizador });
});
