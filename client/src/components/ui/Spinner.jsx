export default function Spinner({ texto = 'A carregar…' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-8 text-sm text-slate-600">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-agro-200 border-t-agro-600" aria-hidden="true" />
      <span>{texto}</span>
    </div>
  );
}
