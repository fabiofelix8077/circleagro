import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { autenticar } from '../middlewares/autenticacao.js';
import { validar } from '../middlewares/validar.js';
import { validarLogin, validarRegisto } from '../validators/auth.validator.js';

const router = Router();

router.post('/registo', validar(validarRegisto), authController.registar);
router.post('/entrar', validar(validarLogin), authController.entrar);
router.get('/perfil', autenticar, authController.perfil);

export default router;
