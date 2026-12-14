import { AppError } from '../../utils/AppError.js';

// Adaptador da PayPay Africa. A documentação técnica pública não foi encontrada
// (endpoints, autenticação e formato de pedido são desconhecidos), por isso este
// adaptador não faz pedidos externos. Falha sempre de forma explícita, em vez de
// inventar endpoints que poderiam cobrar ou confirmar pagamentos incorretamente.
//
// Quando a documentação e as credenciais estiverem disponíveis, esta é a única
// função a alterar. As credenciais entram por variáveis de ambiente pedidas ao developer.
export async function iniciarPagamento() {
  // Motivo técnico para o developer (não é mostrado ao comprador).
  console.warn('PayPay: integração indisponível, aguarda documentação técnica.');
  // Mensagem para o comprador: produto ainda não disponível.
  throw new AppError('Disponível brevemente.', 503);
}
