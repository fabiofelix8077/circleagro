import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { AppError } from '../src/utils/AppError.js';
import { validarIdPedido, validarInicio } from '../src/validators/pagamentos.validator.js';

function capturarErro(fn) {
  try {
    fn();
  } catch (err) {
    return err;
  }
  assert.fail('Era esperado um erro.');
}

describe('validarInicio', () => {
  test('aceita um pedidoId inteiro positivo e devolve só o id', () => {
    assert.deepEqual(validarInicio({ pedidoId: 7, valorKz: 1 }), { pedidoId: 7 });
  });

  test('rejeita pedidoId ausente, zero ou não inteiro com 400', () => {
    for (const corpo of [{}, { pedidoId: 0 }, { pedidoId: 1.5 }, { pedidoId: 'abc' }]) {
      const erro = capturarErro(() => validarInicio(corpo));
      assert.ok(erro instanceof AppError);
      assert.equal(erro.estado, 400);
      assert.ok(erro.detalhes.pedidoId);
    }
  });

  test('rejeita pedidoId acima do limite de INTEGER', () => {
    const erro = capturarErro(() => validarInicio({ pedidoId: 9999999999 }));
    assert.equal(erro.estado, 400);
  });
});

describe('validarIdPedido', () => {
  test('aceita um id válido na rota', () => {
    assert.equal(validarIdPedido('12'), 12);
  });

  test('responde 404 a um id inválido, sem chegar à BD', () => {
    for (const valor of ['abc', '0', '-3', '2.5']) {
      const erro = capturarErro(() => validarIdPedido(valor));
      assert.equal(erro.estado, 404);
    }
  });
});
