import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import { CarrinhoContext } from '../../context/CarrinhoContext.jsx';
import Carrinho from './Carrinho.jsx';

// Mock só da chamada ao catálogo: é a única parte que a falha de rede afeta.
vi.mock('../../api/produtos.api.js', () => ({
  listarCatalogo: vi.fn(() => Promise.reject(new Error('Falha de rede simulada'))),
}));

// Carrinho com um item, montado em memória (o localStorage do jsdom não é fiável aqui).
function carrinhoComItem() {
  return {
    itens: [{ produtoId: 42, quantidade: 2 }],
    total: 2,
    adicionar: () => {},
    alterarQuantidade: () => {},
    remover: () => {},
    esvaziar: () => {},
  };
}

function renderizarCarrinho() {
  return render(
    <CarrinhoContext.Provider value={carrinhoComItem()}>
      <MemoryRouter initialEntries={['/carrinho']}>
        <Carrinho />
      </MemoryRouter>
    </CarrinhoContext.Provider>
  );
}

describe('Carrinho com /api/produtos a falhar', () => {
  test('mostra o aviso de nomes em role=status', async () => {
    renderizarCarrinho();
    const aviso = await waitFor(() => screen.getByRole('status'));
    expect(aviso).toHaveTextContent('Não foi possível carregar os nomes dos produtos');
  });

  test('mantém o botão Finalizar pedido e os itens com id', async () => {
    renderizarCarrinho();
    await waitFor(() => screen.getByRole('status'));
    expect(screen.getByRole('button', { name: 'Finalizar pedido' })).toBeEnabled();
    expect(screen.getByText('Produto n.º 42')).toBeInTheDocument();
  });
});
