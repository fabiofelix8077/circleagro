import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';

// Smoke de HTTP: só cobre respostas que não tocam na base de dados
// (404 de rota desconhecida, 401 sem token e 400 de validação).
let servidor;
let base;

before(async () => {
  servidor = http.createServer(app);
  await new Promise((resolver) => servidor.listen(0, '127.0.0.1', resolver));
  const { port } = servidor.address();
  base = `http://127.0.0.1:${port}/api`;
});

after(async () => {
  await new Promise((resolver) => servidor.close(resolver));
});

async function pedir(caminho, opcoes = {}) {
  const resposta = await fetch(`${base}${caminho}`, opcoes);
  const json = await resposta.json().catch(() => null);
  return { estado: resposta.status, json };
}

describe('rotas inexistentes', () => {
  test('responde 404 em JSON com mensagem em português', async () => {
    const { estado, json } = await pedir('/nao-existe');
    assert.equal(estado, 404);
    assert.equal(json.erro, 'Rota não encontrada.');
  });
});

describe('rotas protegidas sem token', () => {
  test('GET /auth/perfil responde 401', async () => {
    const { estado, json } = await pedir('/auth/perfil');
    assert.equal(estado, 401);
    assert.equal(json.erro, 'Autenticação necessária.');
  });

  test('POST /pedidos responde 401 antes de validar o corpo', async () => {
    const { estado } = await pedir('/pedidos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itens: [] }),
    });
    assert.equal(estado, 401);
  });

  test('POST /produtos responde 401 sem token', async () => {
    const { estado } = await pedir('/produtos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(estado, 401);
  });
});

describe('corpo inválido', () => {
  test('JSON mal formado responde 400 em português', async () => {
    const { estado, json } = await pedir('/auth/registo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"nome": ',
    });
    assert.equal(estado, 400);
    assert.equal(json.erro, 'JSON inválido no corpo do pedido.');
  });

  test('registo sem campos responde 400 com detalhes por campo', async () => {
    const { estado, json } = await pedir('/auth/registo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(estado, 400);
    assert.ok(json.detalhes.nome);
    assert.ok(json.detalhes.email);
    assert.ok(json.detalhes.papel);
  });
});
