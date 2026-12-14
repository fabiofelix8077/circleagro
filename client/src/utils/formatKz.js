// Formata valores monetários em Kwanza no padrão angolano: 15 000,00 Kz.
// Único ponto do cliente autorizado a formatar preços (ver TMS.md).
const SEPARADOR_MILHARES = '\u00A0';

export function formatKz(valor) {
  const numero = Number(valor);
  if (valor === null || valor === undefined || valor === '' || !Number.isFinite(numero)) {
    return '—';
  }

  const sinal = numero < 0 ? '-' : '';
  const [inteira, decimal] = Math.abs(numero).toFixed(2).split('.');
  const agrupada = inteira.replace(/\B(?=(\d{3})+(?!\d))/g, SEPARADOR_MILHARES);
  return `${sinal}${agrupada},${decimal} Kz`;
}
