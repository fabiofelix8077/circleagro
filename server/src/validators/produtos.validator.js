import { AppError } from '../utils/AppError.js';

export const UNIDADES = ['kg', 'saco', 'caixa', 'unidade'];

const LIMITE_PRECO = 9999999999.99; // NUMERIC(12,2)
const LIMITE_QUANTIDADE = 2147483647; // INTEGER

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function numeroOpcional(valor) {
  if (valor === undefined || valor === null || valor === '') return undefined;
  const n = Number(valor);
  return Number.isFinite(n) ? n : NaN;
}

// Campo obrigatório numérico: vazio ou ausente vira NaN (e não 0, como faria Number('')).
function numeroObrigatorio(valor) {
  if (typeof valor === 'number') return valor;
  if (typeof valor === 'string' && valor.trim() !== '') return Number(valor);
  return NaN;
}

function falhar(erros) {
  throw new AppError('Dados inválidos.', 400, erros);
}

// Valida os campos de um produto. Usado em criação e em edição (`parcial` = false exige tudo).
function validarCampos(corpo) {
  const erros = {};
  const nome = texto(corpo.nome);
  const categoria = texto(corpo.categoria);
  const descricao = texto(corpo.descricao);
  const unidade = texto(corpo.unidade);
  const provincia = texto(corpo.provincia);
  const precoKz = numeroObrigatorio(corpo.precoKz);
  const quantidadeDisponivel =
    corpo.quantidadeDisponivel === undefined || corpo.quantidadeDisponivel === null || corpo.quantidadeDisponivel === ''
      ? 0
      : numeroObrigatorio(corpo.quantidadeDisponivel);

  if (nome.length < 2 || nome.length > 120) {
    erros.nome = 'O nome deve ter entre 2 e 120 caracteres.';
  }
  if (categoria.length < 2 || categoria.length > 60) {
    erros.categoria = 'A categoria deve ter entre 2 e 60 caracteres.';
  }
  if (descricao.length > 2000) {
    erros.descricao = 'A descrição não pode ter mais de 2000 caracteres.';
  }
  if (!UNIDADES.includes(unidade)) {
    erros.unidade = 'A unidade deve ser kg, saco, caixa ou unidade.';
  }
  if (!Number.isFinite(precoKz) || precoKz < 0 || precoKz > LIMITE_PRECO) {
    erros.precoKz = 'O preço deve ser um valor em Kz igual ou superior a zero.';
  }
  if (
    !Number.isInteger(quantidadeDisponivel) ||
    quantidadeDisponivel < 0 ||
    quantidadeDisponivel > LIMITE_QUANTIDADE
  ) {
    erros.quantidadeDisponivel = 'A quantidade disponível deve ser um número inteiro igual ou superior a zero.';
  }
  if (provincia.length > 60) {
    erros.provincia = 'A província não pode ter mais de 60 caracteres.';
  }

  return {
    erros,
    dados: {
      nome,
      categoria,
      descricao: descricao || null,
      unidade,
      precoKz,
      quantidadeDisponivel,
      provincia: provincia || null,
    },
  };
}

export function validarCriacao(corpo = {}) {
  const { erros, dados } = validarCampos(corpo);
  if (Object.keys(erros).length > 0) {
    falhar(erros);
  }
  return dados;
}

export function validarAtualizacao(corpo = {}) {
  const { erros, dados } = validarCampos(corpo);
  const ativo = corpo.ativo === undefined ? true : corpo.ativo;
  if (typeof ativo !== 'boolean') {
    erros.ativo = 'O estado ativo deve ser verdadeiro ou falso.';
  }
  if (Object.keys(erros).length > 0) {
    falhar(erros);
  }
  return { ...dados, ativo };
}

// Filtros do catálogo público. Valores inválidos respondem 400 em vez de serem ignorados.
export function validarFiltros(query = {}) {
  const erros = {};
  const categoria = texto(query.categoria) || undefined;
  const provincia = texto(query.provincia) || undefined;
  const pesquisa = texto(query.pesquisa) || undefined;
  const precoMin = numeroOpcional(query.precoMin);
  const precoMax = numeroOpcional(query.precoMax);

  if (Number.isNaN(precoMin) || (precoMin !== undefined && precoMin < 0)) {
    erros.precoMin = 'O preço mínimo deve ser um número igual ou superior a zero.';
  }
  if (Number.isNaN(precoMax) || (precoMax !== undefined && precoMax < 0)) {
    erros.precoMax = 'O preço máximo deve ser um número igual ou superior a zero.';
  }
  if (precoMin !== undefined && precoMax !== undefined && precoMin > precoMax) {
    erros.precoMin = 'O preço mínimo não pode ser superior ao máximo.';
  }
  if (Object.keys(erros).length > 0) {
    falhar(erros);
  }

  return { categoria, provincia, pesquisa, precoMin, precoMax };
}
