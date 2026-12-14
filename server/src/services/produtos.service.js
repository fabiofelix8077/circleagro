import * as produtosRepositorio from '../repositories/produtos.repository.js';
import { AppError } from '../utils/AppError.js';

const MENSAGEM_NAO_ENCONTRADO = 'Produto não encontrado.';

// Garante que o produto existe e pertence ao vendedor autenticado.
// Responde 404 (e não 403) a produtos de outros vendedores para não revelar a sua existência.
async function obterDoProprietario(id, vendedorId) {
  const produto = await produtosRepositorio.encontrarPorId(id);
  if (!produto || produto.vendedor_id !== vendedorId) {
    throw new AppError(MENSAGEM_NAO_ENCONTRADO, 404);
  }
  return produto;
}

export function listarCatalogo(filtros) {
  return produtosRepositorio.listarAtivos(filtros);
}

export async function obterPublico(id) {
  const produto = await produtosRepositorio.encontrarPorId(id);
  if (!produto || !produto.ativo) {
    throw new AppError(MENSAGEM_NAO_ENCONTRADO, 404);
  }
  return produto;
}

export function listarDoVendedor(vendedorId) {
  return produtosRepositorio.listarDoVendedor(vendedorId);
}

export function criar(vendedorId, dados) {
  return produtosRepositorio.criar({ ...dados, vendedorId });
}

export async function atualizar(id, vendedorId, dados) {
  await obterDoProprietario(id, vendedorId);
  return produtosRepositorio.atualizar(id, dados);
}

// Desativa em vez de apagar: itens_pedido referencia produtos com ON DELETE RESTRICT.
export async function desativar(id, vendedorId) {
  await obterDoProprietario(id, vendedorId);
  await produtosRepositorio.desativar(id);
}
