import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/auth.api.js';
import { ErroApi, armazenamento } from '../api/httpClient.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [utilizador, setUtilizador] = useState(null);
  // 'a-carregar' enquanto a sessão guardada é validada; as rotas protegidas esperam por este estado.
  const [estado, setEstado] = useState(() => (armazenamento.obterToken() ? 'a-carregar' : 'pronto'));

  // Valida o token guardado com o servidor. Chamada ao montar e em 'Tentar novamente'.
  // Um 401 termina a sessão; uma falha de rede mantém o token e marca 'sem-ligacao'.
  const validarSessao = useCallback(() => {
    if (!armazenamento.obterToken()) {
      setEstado('pronto');
      return Promise.resolve();
    }
    setEstado('a-carregar');
    return authApi
      .perfil()
      .then(({ utilizador: dados }) => {
        setUtilizador(dados);
        setEstado('pronto');
      })
      .catch((err) => {
        if (err instanceof ErroApi && err.estado === 401) {
          armazenamento.limparToken();
          setUtilizador(null);
          setEstado('pronto');
          return;
        }
        setEstado('sem-ligacao');
      });
  }, []);

  useEffect(() => {
    validarSessao();
  }, [validarSessao]);

  const iniciarSessao = useCallback(({ utilizador: dados, token }) => {
    armazenamento.guardarToken(token);
    setUtilizador(dados);
    return dados;
  }, []);

  const entrar = useCallback(async (dados) => iniciarSessao(await authApi.entrar(dados)), [iniciarSessao]);

  const registar = useCallback(async (dados) => iniciarSessao(await authApi.registar(dados)), [iniciarSessao]);

  const sair = useCallback(() => {
    armazenamento.limparToken();
    setUtilizador(null);
  }, []);

  const valor = useMemo(
    () => ({ utilizador, estado, entrar, registar, sair, tentarNovamente: validarSessao }),
    [utilizador, estado, entrar, registar, sair, validarSessao]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
