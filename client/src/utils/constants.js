// Rota de entrada de cada papel. Usada após login e nas redireções de rotas protegidas.
export const ROTA_INICIAL = {
  comprador: '/catalogo',
  vendedor: '/painel',
};

export const CATEGORIAS = [
  'Cereais',
  'Leguminosas',
  'Hortícolas',
  'Frutas',
  'Tubérculos',
  'Carne e aves',
  'Outros',
];

export const UNIDADES = ['kg', 'saco', 'caixa', 'unidade'];

// Classe base dos campos de formulário, partilhada por Input e pelos selects.
export const CLASSE_CAMPO =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-agro-500 focus:outline-none focus:ring-2 focus:ring-agro-100';
