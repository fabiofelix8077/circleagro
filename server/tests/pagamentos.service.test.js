import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { AppError } from '../src/utils/AppError.js';
import { validarIdPedido } from '../src/validators/pagamentos.validator.js';

// Testes puros das regras de validação de pagamentos. O serviço completo
// (iniciarPagamento) precisa da BD e do adaptador; essa parte fica coberta
// pela verificação HTTP registada na tarefa fase7-verificacao-api.

describe('validarIdPedido (regra da rota de pagamentos)', () => {
  test('aceita o id de um pedido válido', () => {
    assert.equal(validarIdPedido('5'), 5);
  });

  test('rejeita ids que nunca existem, sem chegar à BD', () => {
    for (const valor of ['abc', '0', '-1', '1.5', '']) {
      const erro = (() => {
        try {
          validarIdPedido(valor);
        } catch (err) {
          return err;
        }
        return null;
      })();
      assert.ok(erro instanceof AppError, `valor ${valor} devia falhar`);
      assert.equal(erro.estado, 404);
    }
  });
});
