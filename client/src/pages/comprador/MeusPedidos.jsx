import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelarPedido, iniciarPagamento, listarMeusPedidos } from '../../api/pedidos.api.js';
import { ErroApi } from '../../api/httpClient.js';
import useCarregarLista from '../../hooks/useCarregarLista.js';
import AlertaErro from '../../components/ui/AlertaErro.jsx';
import Button, { classesBotao } from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { formatKz } from '../../utils/formatKz.js';
import { CLASSE_ESTADO, ROTULO_ESTADO } from '../../utils/estadosPedido.js';

// Lista de pedidos do comprador. Só os pedidos pendentes podem ser cancelados pelo comprador.
export default function MeusPedidos() {
  const listar = useCallback(async () => (await listarMeusPedidos()).pedidos, []);
  const { estado, dados: pedidos, erro, recarregar } = useCarregarLista(listar);
  const [aCancelar, setACancelar] = useState(null);
  const [aPagar, setAPagar] = useState(null);
  const [erroAcao, setErroAcao] = useState(null);

  // Inicia o pagamento do pedido. Com a integração indisponível o servidor responde 503
  // e a mensagem aparece no topo da página; o pedido continua pendente.
  async function pagar(id) {
    setErroAcao(null);
    setAPagar(id);
    try {
      await iniciarPagamento(id);
      await recarregar();
    } catch (err) {
      setErroAcao(err instanceof ErroApi ? err : new ErroApi('Não foi possível iniciar o pagamento.', 0));
    } finally {
      setAPagar(null);
    }
  }

  async function cancelar(id) {
    setErroAcao(null);
    setACancelar(id);
    try {
      await cancelarPedido(id);
      await recarregar();
    } catch (err) {
      setErroAcao(err instanceof ErroApi ? err : new ErroApi('Não foi possível cancelar o pedido.', 0));
    } finally {
      setACancelar(null);
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-agro-900">Meus pedidos</h1>
        <p className="text-sm text-slate-600">Acompanhe o estado das suas compras.</p>
      </div>

      {erroAcao ? <AlertaErro mensagem={erroAcao.message} /> : null}

      {estado === 'a-carregar' ? <Spinner texto="A carregar os seus pedidos…" /> : null}

      {estado === 'erro' ? <AlertaErro mensagem={erro} onTentar={recarregar} /> : null}

      {estado === 'pronto' && pedidos.length === 0 ? (
        <EmptyState
          titulo="Ainda não tem pedidos"
          descricao="Quando finalizar um carrinho, os pedidos aparecem aqui."
          acao={<Link to="/catalogo" className={classesBotao('primario')}>Ir ao catálogo</Link>}
        />
      ) : null}

      {estado === 'pronto' && pedidos.length > 0 ? (
        <ul className="flex flex-col gap-4">
          {pedidos.map((pedido) => (
            <li key={pedido.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-semibold text-slate-900">Pedido n.º {pedido.id}</h2>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${CLASSE_ESTADO[pedido.estado]}`}>
                  {ROTULO_ESTADO[pedido.estado]}
                </span>
              </div>
              <ul className="flex flex-col gap-1 text-sm text-slate-600">
                {pedido.itens.map((item) => (
                  <li key={item.produto_id}>
                    {item.quantidade} {item.unidade} de {item.nome} · {formatKz(item.preco_unitario_kz)} / {item.unidade}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <p className="font-semibold text-agro-900">Total: {formatKz(pedido.total_kz)}</p>
                {pedido.estado === 'pendente' ? (
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => pagar(pedido.id)} disabled={aPagar === pedido.id || aCancelar === pedido.id}>
                      {aPagar === pedido.id ? 'A iniciar pagamento…' : 'Pagar'}
                    </Button>
                    <Button variante="perigo" onClick={() => cancelar(pedido.id)} disabled={aCancelar === pedido.id || aPagar === pedido.id}>
                      {aCancelar === pedido.id ? 'A cancelar…' : 'Cancelar pedido'}
                    </Button>
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
