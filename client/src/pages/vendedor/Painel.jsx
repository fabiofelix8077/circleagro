import { Link } from 'react-router-dom';
import useMeusProdutos from '../../hooks/useMeusProdutos.js';
import { useAuth } from '../../hooks/useAuth.js';
import AlertaErro from '../../components/ui/AlertaErro.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { classesBotao } from '../../components/ui/Button.jsx';

// Resumo do vendedor: números dos seus produtos e atalho para o CRUD.
export default function Painel() {
  const { utilizador } = useAuth();
  const { estado, produtos, erro, carregar } = useMeusProdutos();

  const ativos = produtos.filter((p) => p.ativo);
  const semStock = ativos.filter((p) => p.quantidade_disponivel === 0);

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-agro-900">Olá, {utilizador?.nome}</h1>
        <p className="text-sm text-slate-600">Resumo da sua atividade como vendedor.</p>
      </div>

      {estado === 'a-carregar' ? <Spinner texto="A carregar o resumo…" /> : null}

      {estado === 'erro' ? <AlertaErro mensagem={erro} onTentar={carregar} /> : null}

      {estado === 'pronto' && produtos.length === 0 ? (
        <EmptyState
          titulo="Comece por publicar um produto"
          descricao="Assim que publicar um produto, o resumo e o catálogo passam a mostrar a sua oferta."
          acao={<Link to="/meus-produtos" className={classesBotao('primario')}>Ir para Meus produtos</Link>}
        />
      ) : null}

      {estado === 'pronto' && produtos.length > 0 ? (
        <>
          <dl className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <dt className="text-sm text-slate-600">Produtos ativos</dt>
              <dd className="text-3xl font-semibold text-agro-900">{ativos.length}</dd>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <dt className="text-sm text-slate-600">Sem stock</dt>
              <dd className="text-3xl font-semibold text-agro-900">{semStock.length}</dd>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <dt className="text-sm text-slate-600">Desativados</dt>
              <dd className="text-3xl font-semibold text-agro-900">{produtos.length - ativos.length}</dd>
            </div>
          </dl>
          <div>
            <Link to="/meus-produtos" className={classesBotao('primario')}>Gerir produtos</Link>
          </div>
        </>
      ) : null}
    </section>
  );
}
