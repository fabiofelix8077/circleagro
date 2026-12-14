import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { tratarErro, tratarRotaNaoEncontrada } from './middlewares/erro.js';

const app = express();

app.use(cors({ origin: env.origensCliente }));
app.use(express.json({ limit: '100kb' }));

app.use('/api', routes);
app.use('/api', tratarRotaNaoEncontrada);
app.use(tratarErro);

export default app;
