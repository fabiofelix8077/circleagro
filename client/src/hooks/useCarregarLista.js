import { useCallback, useEffect, useState } from 'react';

// Carrega uma lista da API com os estados a-carregar / erro / pronto.
// `carregarFn` devolve a lista; `recarregar` volta a pedi-la (usado após cada ação).
export default function useCarregarLista(carregarFn) {
  const [estado, setEstado] = useState('a-carregar');
  const [dados, setDados] = useState([]);
  const [erro, setErro] = useState('');

  const recarregar = useCallback(async () => {
    setEstado('a-carregar');
    setErro('');
    try {
      setDados(await carregarFn());
      setEstado('pronto');
    } catch (err) {
      setErro(err.message);
      setEstado('erro');
    }
  }, [carregarFn]);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  return { estado, dados, erro, recarregar };
}
