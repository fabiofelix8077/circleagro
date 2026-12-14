import { createContext, useCallback, useEffect, useMemo, useState } from 'react';

export const CarrinhoContext = createContext(null);

const CHAVE_CARRINHO = 'circle-agro.carrinho';

// Lê o carrinho guardado. Um valor corrompido ou ausente devolve carrinho vazio.
function lerCarrinho() {
  try {
    const bruto = localStorage.getItem(CHAVE_CARRINHO);
    const lista = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(lista) ? lista.filter((item) => Number.isInteger(item.produtoId) && item.quantidade > 0) : [];
  } catch {
    return [];
  }
}

// Carrinho do comprador. Guarda só produtoId e quantidade; nome, preço e stock vêm sempre da API.
export function CarrinhoProvider({ children }) {
  const [itens, setItens] = useState(lerCarrinho);

  useEffect(() => {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(itens));
  }, [itens]);

  const adicionar = useCallback((produto, quantidade = 1) => {
    setItens((atuais) => {
      const existente = atuais.find((item) => item.produtoId === produto.id);
      if (existente) {
        return atuais.map((item) =>
          item.produtoId === produto.id ? { ...item, quantidade: item.quantidade + quantidade } : item
        );
      }
      return [...atuais, { produtoId: produto.id, quantidade }];
    });
  }, []);

  const alterarQuantidade = useCallback((produtoId, quantidade) => {
    setItens((atuais) =>
      quantidade > 0
        ? atuais.map((item) => (item.produtoId === produtoId ? { ...item, quantidade } : item))
        : atuais.filter((item) => item.produtoId !== produtoId)
    );
  }, []);

  const remover = useCallback((produtoId) => {
    setItens((atuais) => atuais.filter((item) => item.produtoId !== produtoId));
  }, []);

  const esvaziar = useCallback(() => setItens([]), []);

  const total = useMemo(() => itens.reduce((soma, item) => soma + item.quantidade, 0), [itens]);

  const valor = useMemo(
    () => ({ itens, total, adicionar, alterarQuantidade, remover, esvaziar }),
    [itens, total, adicionar, alterarQuantidade, remover, esvaziar]
  );

  return <CarrinhoContext.Provider value={valor}>{children}</CarrinhoContext.Provider>;
}
