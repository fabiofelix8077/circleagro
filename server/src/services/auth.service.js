import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import * as utilizadoresRepositorio from '../repositories/utilizadores.repository.js';
import { AppError } from '../utils/AppError.js';

const CUSTO_HASH = 10;
const CODIGO_VIOLACAO_UNICIDADE = '23505';
const MENSAGEM_EMAIL_DUPLICADO = 'Já existe uma conta com este email.';
const MENSAGEM_CREDENCIAIS = 'Email ou palavra-passe incorretos.';

function obterSegredo() {
  if (!env.jwtSegredo) {
    throw new Error('JWT_SECRET não está definido. Defina-o no .env da raiz do projeto (ver server/.env.example).');
  }
  return env.jwtSegredo;
}

export function gerarToken(utilizador) {
  return jwt.sign({ papel: utilizador.papel }, obterSegredo(), {
    subject: String(utilizador.id),
    expiresIn: env.jwtExpira,
  });
}

export function verificarToken(token) {
  return jwt.verify(token, obterSegredo());
}

export async function registar(dados) {
  const existente = await utilizadoresRepositorio.encontrarPorEmail(dados.email);
  if (existente) {
    throw new AppError(MENSAGEM_EMAIL_DUPLICADO, 409);
  }

  const palavraPasseHash = await bcrypt.hash(dados.palavraPasse, CUSTO_HASH);

  let utilizador;
  try {
    utilizador = await utilizadoresRepositorio.criar({
      nome: dados.nome,
      email: dados.email,
      telefone: dados.telefone,
      palavraPasseHash,
      papel: dados.papel,
      provincia: dados.provincia,
      municipio: dados.municipio,
    });
  } catch (err) {
    // Corrida entre a verificação e o INSERT: a restrição UNIQUE da BD é a garantia final.
    if (err.code === CODIGO_VIOLACAO_UNICIDADE) {
      throw new AppError(MENSAGEM_EMAIL_DUPLICADO, 409);
    }
    throw err;
  }

  return { utilizador, token: gerarToken(utilizador) };
}

export async function entrar({ email, palavraPasse }) {
  const linha = await utilizadoresRepositorio.encontrarPorEmail(email);
  if (!linha) {
    throw new AppError(MENSAGEM_CREDENCIAIS, 401);
  }

  const palavraPasseCorreta = await bcrypt.compare(palavraPasse, linha.palavra_passe_hash);
  if (!palavraPasseCorreta) {
    throw new AppError(MENSAGEM_CREDENCIAIS, 401);
  }

  const { palavra_passe_hash: _omitida, ...utilizador } = linha;
  return { utilizador, token: gerarToken(utilizador) };
}

export async function obterPerfil(id) {
  const utilizador = await utilizadoresRepositorio.encontrarPorId(id);
  if (!utilizador) {
    throw new AppError('Utilizador não encontrado.', 404);
  }
  return utilizador;
}
