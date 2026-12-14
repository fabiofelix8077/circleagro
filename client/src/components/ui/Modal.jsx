import { useEffect, useId } from 'react';
import { X } from 'lucide-react';

// Diálogo dentro da página. Fecha com Escape, com o botão X e com clique no fundo.
export default function Modal({ aberto, titulo, onFechar, children }) {
  const idTitulo = useId();

  useEffect(() => {
    if (!aberto) return undefined;
    function aoPremirTecla(evento) {
      if (evento.key === 'Escape') onFechar();
    }
    document.addEventListener('keydown', aoPremirTecla);
    return () => document.removeEventListener('keydown', aoPremirTecla);
  }, [aberto, onFechar]);

  if (!aberto) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) onFechar();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={idTitulo} className="text-lg font-semibold text-slate-900">
            {titulo}
          </h2>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
