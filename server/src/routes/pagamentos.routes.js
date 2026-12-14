import { Router } from 'express';
import * as pagamentosController from '../controllers/pagamentos.controller.js';
import { autenticar } from '../middlewares/autenticacao.js';
import { exigirPapel } from '../middlewares/autorizacao.js';
import { validar } from '../middlewares/validar.js';
import { validarInicio } from '../validators/pagamentos.validator.js';

const router = Router();

// Pagamentos são só do comprador: o vendedor não paga pedidos.
const apenasComprador = [autenticar, exigirPapel('comprador')];

router.post('/', ...apenasComprador, validar(validarInicio), pagamentosController.iniciar);
router.get('/pedido/:id', ...apenasComprador, pagamentosController.listarDoPedido);

export default router;
