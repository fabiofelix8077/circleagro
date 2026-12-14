import { useCallback, useEffect, useState } from 'react';
import { listarMeusProdutos } from '../api/produtos.api.js';

// Carrega os produtos do vendedor autenticado com os estados carregando / erro / pronto.
export default function useMeusProdutos() {
  const [estado, setEstado] = useState('a-carregar');
  const [produtos, setProdutos] = useState([]);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    setEstado('a-carregar');
    setErro('');
    try {
      const { produtos: lista } = await listarMeusProdutos();
      setProdutos(lista);
      setEstado('pronto');
    } catch (err) {
      setErro(err.message);
      setEstado('erro');
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return { estado, produtos, erro, carregar };
}
