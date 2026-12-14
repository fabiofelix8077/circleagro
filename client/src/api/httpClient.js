// Cliente HTTP único do cliente. Todas as chamadas passam por `pedir`, que trata
// o token Bearer, a desserialização e os erros da API.
const CHAVE_TOKEN = 'circle-agro.token';

// Em produção, VITE_API_URL aponta para a origem pública do backend (sem /api).
// Em desenvolvimento fica vazio e o proxy do Vite encaminha /api para o Express.
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export const armazenamento = {
  obterToken() {
    return localStorage.getItem(CHAVE_TOKEN);
  },
  guardarToken(token) {
    localStorage.setItem(CHAVE_TOKEN, token);
  },
  limparToken() {
    localStorage.removeItem(CHAVE_TOKEN);
  },
};

// Erro devolvido pela API. `estado` é o HTTP status (0 quando não há ligação) e
// `detalhes` traz os erros por campo nas respostas 400.
export class ErroApi extends Error {
  constructor(mensagem, estado, detalhes) {
    super(mensagem);
    this.name = 'ErroApi';
    this.estado = estado;
    this.detalhes = detalhes;
  }
}

export async function pedir(caminho, { metodo = 'GET', corpo, token = armazenamento.obterToken() } = {}) {
  const cabecalhos = {};
  if (corpo !== undefined) cabecalhos['Content-Type'] = 'application/json';
  if (token) cabecalhos.Authorization = `Bearer ${token}`;

  let resposta;
  try {
    resposta = await fetch(`${API_BASE}/api${caminho}`, {
      method: metodo,
      headers: cabecalhos,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new ErroApi('Não foi possível ligar ao servidor. Verifique a sua ligação.', 0);
  }

  if (resposta.status === 204) return null;

  const json = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new ErroApi(json?.erro ?? 'Ocorreu um erro inesperado. Tente novamente.', resposta.status, json?.detalhes);
  }
  return json;
}
