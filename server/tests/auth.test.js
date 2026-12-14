import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { AppError } from '../src/utils/AppError.js';
import { exigirPapel } from '../src/middlewares/autorizacao.js';
import { validarLogin, validarRegisto } from '../src/validators/auth.validator.js';

const registoValido = {
  nome: 'Ana Silva',
  email: '  Ana@Exemplo.AO ',
  palavraPasse: 'segredo123',
  papel: 'vendedor',
};

function capturarErro(fn) {
  try {
    fn();
  } catch (err) {
    return err;
  }
  assert.fail('Era esperado um erro.');
}

describe('validarRegisto', () => {
  test('aceita dados válidos e normaliza o email', () => {
    const dados = validarRegisto(registoValido);
    assert.equal(dados.email, 'ana@exemplo.ao');
    assert.equal(dados.nome, 'Ana Silva');
    assert.equal(dados.papel, 'vendedor');
    assert.equal(dados.telefone, null);
  });

  test('rejeita um papel fora de comprador/vendedor', () => {
    const erro = capturarErro(() => validarRegisto({ ...registoValido, papel: 'administrador' }));
    assert.ok(erro instanceof AppError);
    assert.equal(erro.estado, 400);
    assert.ok(erro.detalhes.papel);
  });

  test('rejeita palavra-passe com menos de 8 caracteres', () => {
    const erro = capturarErro(() => validarRegisto({ ...registoValido, palavraPasse: '123' }));
    assert.equal(erro.estado, 400);
    assert.ok(erro.detalhes.palavraPasse);
  });

  test('rejeita email sem formato válido', () => {
    const erro = capturarErro(() => validarRegisto({ ...registoValido, email: 'ana-sem-arroba' }));
    assert.ok(erro.detalhes.email);
  });
});

describe('validarLogin', () => {
  test('exige email e palavra-passe', () => {
    const erro = capturarErro(() => validarLogin({}));
    assert.ok(erro.detalhes.email);
    assert.ok(erro.detalhes.palavraPasse);
  });
});

describe('exigirPapel', () => {
  test('responde 401 quando não há utilizador autenticado', () => {
    const erro = capturarErro(() => exigirPapel('vendedor')({}, {}, (e) => { throw e; }));
    assert.equal(erro.estado, 401);
  });

  test('responde 403 quando o papel não é permitido', () => {
    const req = { utilizador: { id: 1, papel: 'comprador' } };
    const erro = capturarErro(() => exigirPapel('vendedor')(req, {}, (e) => { throw e; }));
    assert.equal(erro.estado, 403);
  });

  test('deixa passar quando o papel é permitido', () => {
    const req = { utilizador: { id: 1, papel: 'vendedor' } };
    let chamado = false;
    exigirPapel('vendedor')(req, {}, (e) => {
      assert.equal(e, undefined);
      chamado = true;
    });
    assert.equal(chamado, true);
  });
});
