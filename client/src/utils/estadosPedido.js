// Rótulos em português dos estados do pedido, espelho dos valores da BD.
export const ROTULO_ESTADO = {
  pendente: 'Pendente',
  confirmado: 'Confirmado',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
};

// Classes de cor por estado, com os tokens do projeto (agro para o positivo, slate/red para o resto).
export const CLASSE_ESTADO = {
  pendente: 'bg-amber-100 text-amber-800',
  confirmado: 'bg-agro-100 text-agro-900',
  entregue: 'bg-agro-600 text-white',
  cancelado: 'bg-slate-200 text-slate-700',
};
