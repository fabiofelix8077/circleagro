import { MapPin, Package } from 'lucide-react';
import { formatKz } from '../../utils/formatKz.js';

// Cartão de um produto. `acoes` recebe botões extra (ex.: editar/desativar no painel do vendedor).
export default function ProdutoCard({ produto, acoes = null, aoComprar = null }) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-agro-700">{produto.categoria}</p>
          <h3 className="text-lg font-semibold text-slate-900">{produto.nome}</h3>
        </div>
        {produto.ativo === false ? (
          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">Desativado</span>
        ) : null}
      </div>

      {produto.descricao ? <p className="line-clamp-3 text-sm text-slate-600">{produto.descricao}</p> : null}

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
        <span className="inline-flex items-center gap-1">
          <Package className="h-4 w-4" aria-hidden="true" />
          {produto.quantidade_disponivel} {produto.unidade} disponíveis
        </span>
        {produto.provincia ? (
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {produto.provincia}
          </span>
        ) : null}
      </div>

      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-3">
        <p className="text-xl font-semibold text-agro-900">
          {formatKz(produto.preco_kz)}
          <span className="text-sm font-normal text-slate-500"> / {produto.unidade}</span>
        </p>
        {acoes}
        {aoComprar ? (
          <button
            type="button"
            onClick={() => aoComprar(produto)}
            className="inline-flex items-center justify-center rounded-lg bg-agro-600 px-4 py-2 text-sm font-medium text-white hover:bg-agro-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-agro-500"
          >
            Comprar
          </button>
        ) : null}
      </div>
    </article>
  );
}
