import { AppError } from '../utils/AppError.js';

export const PAPEIS = ['comprador', 'vendedor'];

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_TELEFONE = /^\+?[0-9 ]{7,20}$/;

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function falhar(erros) {
  throw new AppError('Dados inválidos.', 400, erros);
}

export function validarRegisto(corpo = {}) {
  const erros = {};
  const nome = texto(corpo.nome);
  const email = texto(corpo.email).toLowerCase();
  const palavraPasse = typeof corpo.palavraPasse === 'string' ? corpo.palavraPasse : '';
  const telefone = texto(corpo.telefone);
  const papel = texto(corpo.papel);
  const provincia = texto(corpo.provincia);
  const municipio = texto(corpo.municipio);

  if (nome.length < 2 || nome.length > 120) {
    erros.nome = 'O nome deve ter entre 2 e 120 caracteres.';
  }
  if (!REGEX_EMAIL.test(email) || email.length > 160) {
    erros.email = 'Indique um email válido.';
  }
  // 72 é o limite de bytes que o bcrypt processa; acima disso a palavra-passe seria truncada.
  const bytesPalavraPasse = Buffer.byteLength(palavraPasse, 'utf8');
  if (palavraPasse.length < 8 || bytesPalavraPasse > 72) {
    erros.palavraPasse = 'A palavra-passe deve ter entre 8 e 72 caracteres.';
  }
  if (!PAPEIS.includes(papel)) {
    erros.papel = 'O tipo de conta deve ser comprador ou vendedor.';
  }
  if (telefone && !REGEX_TELEFONE.test(telefone)) {
    erros.telefone = 'Indique um número de telefone válido.';
  }
  if (provincia.length > 60) {
    erros.provincia = 'A província não pode ter mais de 60 caracteres.';
  }
  if (municipio.length > 60) {
    erros.municipio = 'O município não pode ter mais de 60 caracteres.';
  }

  if (Object.keys(erros).length > 0) {
    falhar(erros);
  }

  return {
    nome,
    email,
    palavraPasse,
    telefone: telefone || null,
    papel,
    provincia: provincia || null,
    municipio: municipio || null,
  };
}

export function validarLogin(corpo = {}) {
  const erros = {};
  const email = texto(corpo.email).toLowerCase();
  const palavraPasse = typeof corpo.palavraPasse === 'string' ? corpo.palavraPasse : '';

  if (!email) {
    erros.email = 'Indique o email.';
  }
  if (!palavraPasse) {
    erros.palavraPasse = 'Indique a palavra-passe.';
  }

  if (Object.keys(erros).length > 0) {
    falhar(erros);
  }

  return { email, palavraPasse };
}
