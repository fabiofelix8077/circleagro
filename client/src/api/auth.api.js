import { pedir } from './httpClient.js';

// Registo e login não enviam token: são chamadas anónimas.
export function registar(dados) {
  return pedir('/auth/registo', { metodo: 'POST', corpo: dados, token: null });
}

export function entrar(dados) {
  return pedir('/auth/entrar', { metodo: 'POST', corpo: dados, token: null });
}

export function perfil() {
  return pedir('/auth/perfil');
}
