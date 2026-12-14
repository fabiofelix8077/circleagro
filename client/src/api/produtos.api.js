import { pedir } from './httpClient.js';

// Filtros vazios são omitidos da query string, para o servidor aplicar só os pedidos.
export function listarCatalogo(filtros = {}) {
  const parametros = new URLSearchParams();
  Object.entries(filtros).forEach(([chave, valor]) => {
    if (valor !== undefined && valor !== null && valor !== '') parametros.set(chave, String(valor));
  });
  const query = parametros.toString();
  return pedir(`/produtos${query ? `?${query}` : ''}`);
}

export function listarMeusProdutos() {
  return pedir('/produtos/meus');
}

export function criarProduto(dados) {
  return pedir('/produtos', { metodo: 'POST', corpo: dados });
}

export function atualizarProduto(id, dados) {
  return pedir(`/produtos/${id}`, { metodo: 'PUT', corpo: dados });
}

export function desativarProduto(id) {
  return pedir(`/produtos/${id}`, { metodo: 'DELETE' });
}
