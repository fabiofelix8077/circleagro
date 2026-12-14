import { useCallback, useState } from 'react';
import { listarEncomendas, mudarEstadoPedido } from '../../api/pedidos.api.js';
import { ErroApi } from '../../api/httpClient.js';
import useCarregarLista from '../../hooks/useCarregarLista.js';
import AlertaErro from '../../components/ui/AlertaErro.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { formatKz } from '../../utils/formatKz.js';
import { CLASSE_ESTADO, ROTULO_ESTADO } from '../../utils/estadosPedido.js';

// Ações disponíveis por estado. Espelha as transições do servidor (pedidos.service.js).
const ACOES_POR_ESTADO = {
  pendente: [
    { estado: 'confirmado', rotulo: 'Confirmar', variante: 'primario' },
    { estado: 'cancelado', rotulo: 'Cancelar', variante: 'perigo' },
  ],
  confirmado: [
    { estado: 'entregue', rotulo: 'Marcar entregue', variante: 'primario' },
    { estado: 'cancelado', rotulo: 'Cancelar', variante: 'perigo' },
  ],
  entregue: [],
  cancelado: [],
};

// Encomendas do vendedor: pedidos que contêm produtos seus. Mostra só os itens deste vendedor.
export default function Encomendas() {
  const listar = useCallback(async () => (await listarEncomendas()).pedidos, []);
  const { estado, dados: pedidos, erro, recarregar } = useCarregarLista(listar);
  const [aAlterar, setAAlterar] = useState(null);
  const [erroAcao, setErroAcao] = useState(null);

  async function mudar(id, novoEstado) {
    setErroAcao(null);
    setAAlterar(id);
    try {
      await mudarEstadoPedido(id, novoEstado);
      await recarregar();
    } catch (err) {
      setErroAcao(err instanceof ErroApi ? err : new ErroApi('Não foi possível alterar o pedido.', 0));
    } finally {
      setAAlterar(null);
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-agro-900">Encomendas</h1>
        <p className="text-sm text-slate-600">Pedidos que incluem os seus produtos.</p>
      </div>

      {erroAcao ? <AlertaErro mensagem={erroAcao.message} /> : null}

      {estado === 'a-carregar' ? <Spinner texto="A carregar encomendas…" /> : null}

      {estado === 'erro' ? <AlertaErro mensagem={erro} onTentar={recarregar} /> : null}

      {estado === 'pronto' && pedidos.length === 0 ? (
        <EmptyState
          titulo="Ainda não tem encomendas"
          descricao="Quando um comprador encomendar um dos seus produtos, o pedido aparece aqui."
        />
      ) : null}

      {estado === 'pronto' && pedidos.length > 0 ? (
        <ul className="flex flex-col gap-4">
          {pedidos.map((pedido) => {
            return (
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
                  <p className="font-semibold text-agro-900">Total do pedido: {formatKz(pedido.total_kz)}</p>
                  <div className="flex flex-wrap gap-2">
                    {(ACOES_POR_ESTADO[pedido.estado] ?? []).map((acao) => (
                      <Button
                        key={acao.estado}
                        variante={acao.variante}
                        onClick={() => mudar(pedido.id, acao.estado)}
                        disabled={aAlterar === pedido.id}
                      >
                        {acao.rotulo}
                      </Button>
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}
