const VARIANTES = {
  primario: 'bg-agro-600 text-white hover:bg-agro-700 focus-visible:ring-agro-500',
  secundario: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus-visible:ring-slate-400',
  perigo: 'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500',
};

// Classes do botão, para aplicar também a links (<Link className={classesBotao('primario')}>).
export function classesBotao(variante = 'primario', extra = '') {
  return `inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTES[variante]} ${extra}`;
}

export default function Button({ variante = 'primario', tipo = 'button', className = '', children, ...props }) {
  return (
    <button type={tipo} className={classesBotao(variante, className)} {...props}>
      {children}
    </button>
  );
}
