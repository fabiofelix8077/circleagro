import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { AppError } from '../src/utils/AppError.js';
import { validarCriacaoPedido, validarEstado } from '../src/validators/pedidos.validator.js';

function capturarErro(fn) {
  try {
    fn();
  } catch (err) {
    return err;
  }
  assert.fail('Era esperado um erro.');
}

describe('validarCriacaoPedido', () => {
  test('aceita um carrinho válido e devolve só produtoId e quantidade', () => {
    const itens = validarCriacaoPedido({
      itens: [{ produtoId: 3, quantidade: 2, precoKz: 1 }],
    });
    // O preço enviado pelo cliente é descartado: o total vem sempre da BD.
    assert.deepEqual(itens, [{ produtoId: 3, quantidade: 2 }]);
  });

  test('rejeita carrinho vazio com 400', () => {
    const erro = capturarErro(() => validarCriacaoPedido({ itens: [] }));
    assert.ok(erro instanceof AppError);
    assert.equal(erro.estado, 400);
    assert.ok(erro.detalhes.itens);
  });

  test('rejeita quantidade zero ou não inteira', () => {
    const erro = capturarErro(() => validarCriacaoPedido({ itens: [{ produtoId: 1, quantidade: 1.5 }] }));
    assert.equal(erro.estado, 400);
    assert.ok(erro.detalhes['itens[0].quantidade']);
  });

  test('rejeita produtoId acima do limite de INTEGER (evita 500 na BD)', () => {
    const erro = capturarErro(() => validarCriacaoPedido({ itens: [{ produtoId: 9999999999, quantidade: 1 }] }));
    assert.equal(erro.estado, 400);
    assert.ok(erro.detalhes['itens[0].produtoId']);
  });

  test('rejeita o mesmo produto repetido no carrinho', () => {
    const erro = capturarErro(() =>
      validarCriacaoPedido({ itens: [{ produtoId: 1, quantidade: 1 }, { produtoId: 1, quantidade: 2 }] })
    );
    assert.equal(erro.estado, 400);
    assert.ok(erro.detalhes['itens[1].produtoId']);
  });

  test('rejeita mais de 50 produtos no carrinho', () => {
    const itens = Array.from({ length: 51 }, (_, i) => ({ produtoId: i + 1, quantidade: 1 }));
    const erro = capturarErro(() => validarCriacaoPedido({ itens }));
    assert.equal(erro.estado, 400);
  });
});

describe('validarEstado', () => {
  test('aceita os estados que o vendedor pode definir', () => {
    for (const estado of ['confirmado', 'entregue', 'cancelado']) {
      assert.deepEqual(validarEstado({ estado }), { estado });
    }
  });

  test('rejeita estado inexistente e o estado pendente', () => {
    for (const estado of ['voando', 'pendente']) {
      const erro = capturarErro(() => validarEstado({ estado }));
      assert.equal(erro.estado, 400);
      assert.ok(erro.detalhes.estado);
    }
  });
});
