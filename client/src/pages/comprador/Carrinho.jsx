import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { criarPedidos } from '../../api/pedidos.api.js';
import { listarCatalogo } from '../../api/produtos.api.js';
import { ErroApi } from '../../api/httpClient.js';
import { useCarrinho } from '../../hooks/useCarrinho.js';
import Button, { classesBotao } from '../../components/ui/Button.jsx';
import AlertaErro from '../../components/ui/AlertaErro.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { formatKz } from '../../utils/formatKz.js';

// Carrinho do comprador. Só guarda produtoId e quantidade; o preço e o total são
// mostrados a partir da API no momento de finalizar (ver pedidos.service.js).
export default function Carrinho() {
  const { itens, alterarQuantidade, remover, esvaziar } = useCarrinho();
  const navigate = useNavigate();
  const [aEnviar, setAEnviar] = useState(false);
  const [erro, setErro] = useState(null);
  const [confirmacao, setConfirmacao] = useState(null);
  // Nomes e preços vêm da API; o carrinho só guarda ids e quantidades.
  const [produtosPorId, setProdutosPorId] = useState(new Map());
  const [erroNomes, setErroNomes] = useState(false);

  useEffect(() => {
    let ativo = true;
    listarCatalogo()
      .then(({ produtos }) => {
        if (ativo) setProdutosPorId(new Map(produtos.map((p) => [p.id, p])));
      })
      .catch(() => {
        // Sem catálogo o carrinho mostra os ids e avisa; finalizar continua a funcionar.
        if (ativo) setErroNomes(true);
      });
    return () => {
      ativo = false;
    };
  }, []);

  async function finalizar() {
    setErro(null);
    setAEnviar(true);
    try {
      const { pedidos } = await criarPedidos(itens.map(({ produtoId, quantidade }) => ({ produtoId, quantidade })));
      esvaziar();
      setConfirmacao(pedidos);
    } catch (err) {
      setErro(err instanceof ErroApi ? err : new ErroApi('Não foi possível criar o pedido. Tente novamente.', 0));
    } finally {
      setAEnviar(false);
    }
  }

  if (confirmacao) {
    return (
      <section className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold text-agro-900">Pedido registado</h1>
          <p className="text-sm text-slate-600">
            {confirmacao.length === 1
              ? 'Criámos 1 pedido para o seu carrinho.'
              : `Criámos ${confirmacao.length} pedidos, um por vendedor.`}
          </p>
        </div>
        <ul className="flex flex-col gap-2">
          {confirmacao.map((pedido) => (
            <li key={pedido.id} className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">
              Pedido n.º {pedido.id} · {formatKz(pedido.total_kz)}
            </li>
          ))}
        </ul>
        <div>
          <Link to="/pedidos" className={classesBotao('primario')}>Ver os meus pedidos</Link>
        </div>
      </section>
    );
  }

  if (itens.length === 0) {
    return (
      <EmptyState
        titulo="O carrinho está vazio"
        descricao="Escolha produtos no catálogo e use o botão Comprar para os adicionar aqui."
        acao={<Link to="/catalogo" className={classesBotao('primario')}>Ver catálogo</Link>}
      />
    );
  }

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-agro-900">Carrinho</h1>
        <p className="text-sm text-slate-600">
          O preço final é calculado pelo servidor. Cada vendedor recebe um pedido separado.
        </p>
      </div>

      {erro ? <AlertaErro mensagem={erro.message} /> : null}

      {erroNomes ? (
        <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Não foi possível carregar os nomes dos produtos. Os itens continuam no carrinho e o pedido pode ser finalizado.
        </p>
      ) : null}

      <ul className="flex flex-col gap-3">
        {itens.map((item) => (
          <li key={item.produtoId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <span className="text-sm text-slate-700">
              {produtosPorId.get(item.produtoId)?.nome ?? `Produto n.º ${item.produtoId}`}
              {produtosPorId.get(item.produtoId) ? (
                <span className="block text-slate-500">
                  {formatKz(produtosPorId.get(item.produtoId).preco_kz)} / {produtosPorId.get(item.produtoId).unidade}
                </span>
              ) : null}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Diminuir quantidade"
                onClick={() => alterarQuantidade(item.produtoId, item.quantidade - 1)}
                className="rounded-md border border-slate-300 p-1.5 hover:bg-slate-50"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="w-10 text-center text-sm font-medium">{item.quantidade}</span>
              <button
                type="button"
                aria-label="Aumentar quantidade"
                onClick={() => alterarQuantidade(item.produtoId, item.quantidade + 1)}
                className="rounded-md border border-slate-300 p-1.5 hover:bg-slate-50"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Remover do carrinho"
                onClick={() => remover(item.produtoId)}
                className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button variante="secundario" onClick={() => navigate('/catalogo')} disabled={aEnviar}>
          Continuar a comprar
        </Button>
        <Button onClick={finalizar} disabled={aEnviar}>
          {aEnviar ? 'A finalizar…' : 'Finalizar pedido'}
        </Button>
      </div>
    </section>
  );
}
