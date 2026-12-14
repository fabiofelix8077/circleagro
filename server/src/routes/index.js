import { Router } from 'express';
import { pool } from '../config/database.js';
import authRoutes from './auth.routes.js';
import produtosRoutes from './produtos.routes.js';
import pedidosRoutes from './pedidos.routes.js';
import pagamentosRoutes from './pagamentos.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/produtos', produtosRoutes);
router.use('/pedidos', pedidosRoutes);
router.use('/pagamentos', pagamentosRoutes);

router.get('/saude', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ estado: 'ok', baseDeDados: 'ligada' });
  } catch (err) {
    console.error('Falha no teste à base de dados:', err.message);
    res.status(503).json({ estado: 'erro', baseDeDados: 'indisponivel' });
  }
});

export default router;
