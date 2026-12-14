import { useEffect, useState } from 'react';
import { listarCatalogo } from '../../api/produtos.api.js';
import ProdutoCard from '../../components/produtos/ProdutoCard.jsx';
import AlertaErro from '../../components/ui/AlertaErro.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Input from '../../components/ui/Input.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useCarrinho } from '../../hooks/useCarrinho.js';
import { CATEGORIAS } from '../../utils/constants.js';

const FILTROS_VAZIOS = { categoria: '', provincia: '', pesquisa: '', precoMin: '', precoMax: '' };

// Catálogo do comprador. Os filtros aplicados são o estado `aplicados`; o formulário
// edita um rascunho e só se aplica ao submeter, para não disparar um pedido por tecla.
export default function Catalogo() {
  const { adicionar } = useCarrinho();
  const [rascunho, setRascunho] = useState(FILTROS_VAZIOS);
  const [aplicados, setAplicados] = useState(FILTROS_VAZIOS);
  const [estado, setEstado] = useState('a-carregar');
  const [produtos, setProdutos] = useState([]);
  const [erro, setErro] = useState('');
  const [recarregar, setRecarregar] = useState(0);

  const filtrosAtivos = Object.values(aplicados).some((v) => v !== '');

  useEffect(() => {
    let ativo = true;
    setEstado('a-carregar');
    setErro('');
    listarCatalogo(aplicados)
      .then(({ produtos: lista }) => {
        if (!ativo) return;
        setProdutos(lista);
        setEstado('pronto');
      })
      .catch((err) => {
        if (!ativo) return;
        setErro(err.message);
        setEstado('erro');
      });
    return () => {
      ativo = false;
    };
  }, [aplicados, recarregar]);

  function submeter(evento) {
    evento.preventDefault();
    setAplicados(rascunho);
  }

  function limpar() {
    setRascunho(FILTROS_VAZIOS);
    setAplicados(FILTROS_VAZIOS);
  }

  function alterar(campo) {
    return (evento) => setRascunho((atuais) => ({ ...atuais, [campo]: evento.target.value }));
  }

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-agro-900">Catálogo</h1>
        <p className="text-sm text-slate-600">Produtos disponíveis de vendedores em Angola.</p>
      </div>

      <form onSubmit={submeter} className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <Input id="filtro-pesquisa" label="Pesquisar" value={rascunho.pesquisa} onChange={alterar('pesquisa')} placeholder="Ex.: milho" />
        </div>
        <Input id="filtro-categoria" as="select" label="Categoria" value={rascunho.categoria} onChange={alterar('categoria')}>
          <option value="">Todas</option>
          {CATEGORIAS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </Input>
        <Input id="filtro-provincia" label="Província" value={rascunho.provincia} onChange={alterar('provincia')} />
        <Input id="filtro-preco-min" type="number" min="0" label="Preço mín. (Kz)" value={rascunho.precoMin} onChange={alterar('precoMin')} />
        <Input id="filtro-preco-max" type="number" min="0" label="Preço máx. (Kz)" value={rascunho.precoMax} onChange={alterar('precoMax')} />
        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-6 lg:justify-end">
          <Button variante="secundario" onClick={limpar} disabled={!filtrosAtivos && !Object.values(rascunho).some((v) => v !== '')}>
            Limpar filtros
          </Button>
          <Button tipo="submit">Aplicar filtros</Button>
        </div>
      </form>

      {estado === 'a-carregar' ? <Spinner texto="A carregar produtos…" /> : null}

      {estado === 'erro' ? <AlertaErro mensagem={erro} onTentar={() => setRecarregar((n) => n + 1)} /> : null}

      {estado === 'pronto' && produtos.length === 0 ? (
        <EmptyState
          titulo={filtrosAtivos ? 'Nenhum produto corresponde aos filtros' : 'Ainda não há produtos à venda'}
          descricao={filtrosAtivos ? 'Experimente outra pesquisa ou remova alguns filtros.' : 'Volte mais tarde: os vendedores publicam novos produtos com frequência.'}
          acao={filtrosAtivos ? <Button variante="secundario" onClick={limpar}>Limpar filtros</Button> : null}
        />
      ) : null}

      {estado === 'pronto' && produtos.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {produtos.map((produto) => (
            <ProdutoCard key={produto.id} produto={produto} aoComprar={adicionar} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
