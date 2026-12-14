import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// O .env do projeto vive na raiz (Circle-Agro/.env), independentemente do diretório de execução.
const raizProjeto = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
dotenv.config({ path: path.join(raizProjeto, '.env') });

function obter(nome, predefinido) {
  const valor = process.env[nome];
  return valor === undefined || valor === '' ? predefinido : valor;
}

export const env = {
  porta: Number(obter('PORT', 3001)),
  databaseUrl: obter('DATABASE_URL', ''),
  jwtSegredo: obter('JWT_SECRET', ''),
  jwtExpira: obter('JWT_EXPIRA', '7d'),
  origensCliente: obter('CLIENT_ORIGIN', 'http://localhost:5173')
    .split(',')
    .map((origem) => origem.trim())
    .filter(Boolean),
};
