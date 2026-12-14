import { AppError } from '../utils/AppError.js';

export const ESTADOS_DEFINIDOS_PELO_VENDEDOR = ['confirmado', 'entregue', 'cancelado'];

const MAXIMO_ITENS = 50;
const MAXIMO_QUANTIDADE = 100000;
const MAXIMO_ID = 2147483647; // limite de INTEGER no PostgreSQL

function falhar(erros) {
  throw new AppError('Dados inválidos.', 400, erros);
}

function inteiroPositivo(valor, maximo) {
  return Number.isInteger(valor) && valor > 0 && valor <= maximo;
}

// Valida o carrinho enviado pelo comprador. Só aceita produtoId e quantidade;
// preços e totais nunca vêm do cliente.
export function validarCriacaoPedido(corpo = {}) {
  const erros = {};
  const itens = corpo.itens;

  if (!Array.isArray(itens) || itens.length === 0) {
    falhar({ itens: 'O carrinho não pode estar vazio.' });
  }
  if (itens.length > MAXIMO_ITENS) {
    falhar({ itens: `O carrinho não pode ter mais de ${MAXIMO_ITENS} produtos.` });
  }

  const normalizados = [];
  const idsVistos = new Set();

  itens.forEach((item, indice) => {
    const produtoId = Number(item?.produtoId);
    const quantidade = Number(item?.quantidade);

    if (!inteiroPositivo(produtoId, MAXIMO_ID)) {
      erros[`itens[${indice}].produtoId`] = 'Produto inválido.';
      return;
    }
    if (!inteiroPositivo(quantidade, MAXIMO_QUANTIDADE)) {
      erros[`itens[${indice}].quantidade`] = 'A quantidade deve ser um número inteiro entre 1 e 100 000.';
      return;
    }
    if (idsVistos.has(produtoId)) {
      erros[`itens[${indice}].produtoId`] = 'O mesmo produto aparece mais de uma vez no carrinho.';
      return;
    }
    idsVistos.add(produtoId);
    normalizados.push({ produtoId, quantidade });
  });

  if (Object.keys(erros).length > 0) {
    falhar(erros);
  }
  return normalizados;
}

export function validarEstado(corpo = {}) {
  const estado = typeof corpo.estado === 'string' ? corpo.estado.trim() : '';
  if (!ESTADOS_DEFINIDOS_PELO_VENDEDOR.includes(estado)) {
    falhar({ estado: 'O estado deve ser confirmado, entregue ou cancelado.' });
  }
  return { estado };
}
