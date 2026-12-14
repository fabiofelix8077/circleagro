import { Router } from 'express';
import * as pedidosController from '../controllers/pedidos.controller.js';
import { autenticar } from '../middlewares/autenticacao.js';
import { exigirPapel } from '../middlewares/autorizacao.js';
import { validar } from '../middlewares/validar.js';
import { validarCriacaoPedido, validarEstado } from '../validators/pedidos.validator.js';

const router = Router();

const apenasComprador = [autenticar, exigirPapel('comprador')];
const apenasVendedor = [autenticar, exigirPapel('vendedor')];

// Comprador: criar pedidos e acompanhar os seus.
router.post('/', ...apenasComprador, validar(validarCriacaoPedido), pedidosController.criar);
router.get('/', ...apenasComprador, pedidosController.listarComprador);
router.patch('/:id/cancelar', ...apenasComprador, pedidosController.cancelar);

// Vendedor: encomendas que contêm os seus produtos e mudança de estado.
// `/encomendas` tem de ficar antes de qualquer `/:id`.
router.get('/encomendas', ...apenasVendedor, pedidosController.listarVendedor);
router.patch('/:id/estado', ...apenasVendedor, validar(validarEstado), pedidosController.mudarEstado);

export default router;
