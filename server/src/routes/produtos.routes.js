import { Router } from 'express';
import * as produtosController from '../controllers/produtos.controller.js';
import { autenticar } from '../middlewares/autenticacao.js';
import { exigirPapel } from '../middlewares/autorizacao.js';
import { validar } from '../middlewares/validar.js';
import {
  validarAtualizacao,
  validarCriacao,
  validarFiltros,
} from '../validators/produtos.validator.js';

const router = Router();

// Os filtros do catálogo são validados e guardados em req.filtros.
function validarQuery(req, res, next) {
  try {
    req.filtros = validarFiltros(req.query);
    return next();
  } catch (err) {
    return next(err);
  }
}

const apenasVendedor = [autenticar, exigirPapel('vendedor')];

// Rotas públicas do catálogo.
router.get('/', validarQuery, produtosController.listarCatalogo);

// Rotas do vendedor. `/meus` tem de ficar antes de `/:id` para não ser apanhada pelo parâmetro.
router.get('/meus', ...apenasVendedor, produtosController.listarDoVendedor);
router.post('/', ...apenasVendedor, validar(validarCriacao), produtosController.criar);
router.put('/:id', ...apenasVendedor, validar(validarAtualizacao), produtosController.atualizar);
router.delete('/:id', ...apenasVendedor, produtosController.desativar);

router.get('/:id', produtosController.obterPublico);

export default router;
