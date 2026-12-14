// Estado vazio que orienta: explica o que falta e aponta a ação seguinte.
export default function EmptyState({ titulo, descricao, acao = null }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
      <h2 className="text-lg font-semibold text-slate-900">{titulo}</h2>
      <p className="max-w-md text-sm text-slate-600">{descricao}</p>
      {acao ? <div className="mt-2">{acao}</div> : null}
    </div>
  );
}
