import { useState } from 'react';
import { atualizarProduto, criarProduto, desativarProduto } from '../../api/produtos.api.js';
import useMeusProdutos from '../../hooks/useMeusProdutos.js';
import ProdutoCard from '../../components/produtos/ProdutoCard.jsx';
import ProdutoForm from '../../components/produtos/ProdutoForm.jsx';
import AlertaErro from '../../components/ui/AlertaErro.jsx';
import Button from '../../components/ui/Button.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { ErroApi } from '../../api/httpClient.js';

// Painel de CRUD dos produtos do vendedor. Criar e editar usam o mesmo modal e formulário.
export default function MeusProdutos() {
  const { estado, produtos, erro, carregar } = useMeusProdutos();
  const [modo, setModo] = useState(null); // null | 'criar' | 'editar' | 'desativar'
  const [alvo, setAlvo] = useState(null);
  const [erroApi, setErroApi] = useState(null);
  const [aDesativar, setADesativar] = useState(false);

  function abrir(novoModo, produto = null) {
    setErroApi(null);
    setAlvo(produto);
    setModo(novoModo);
  }

  function fechar() {
    setModo(null);
    setAlvo(null);
    setErroApi(null);
  }

  async function guardar(dados) {
    setErroApi(null);
    try {
      if (modo === 'editar') {
        await atualizarProduto(alvo.id, dados);
      } else {
        await criarProduto(dados);
      }
      fechar();
      await carregar();
    } catch (err) {
      setErroApi(err instanceof ErroApi ? err : new ErroApi('Não foi possível guardar o produto.', 0));
    }
  }

  async function confirmarDesativar() {
    setADesativar(true);
    try {
      await desativarProduto(alvo.id);
      fechar();
      await carregar();
    } catch (err) {
      setErroApi(err instanceof ErroApi ? err : new ErroApi('Não foi possível desativar o produto.', 0));
    } finally {
      setADesativar(false);
    }
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-agro-900">Meus produtos</h1>
          <p className="text-sm text-slate-600">Gerir os produtos que publica para venda.</p>
        </div>
        <Button onClick={() => abrir('criar')}>Novo produto</Button>
      </div>

      {estado === 'a-carregar' ? <Spinner texto="A carregar os seus produtos…" /> : null}

      {estado === 'erro' ? <AlertaErro mensagem={erro} onTentar={carregar} /> : null}

      {estado === 'pronto' && produtos.length === 0 ? (
        <EmptyState
          titulo="Ainda não tem produtos"
          descricao="Publique o seu primeiro produto para que os compradores o encontrem no catálogo."
          acao={<Button onClick={() => abrir('criar')}>Publicar primeiro produto</Button>}
        />
      ) : null}

      {estado === 'pronto' && produtos.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {produtos.map((produto) => (
            <ProdutoCard
              key={produto.id}
              produto={produto}
              acoes={
                <div className="flex gap-2">
                  <Button variante="secundario" onClick={() => abrir('editar', produto)}>Editar</Button>
                  {produto.ativo ? (
                    <Button variante="perigo" onClick={() => abrir('desativar', produto)}>Desativar</Button>
                  ) : null}
                </div>
              }
            />
          ))}
        </div>
      ) : null}

      <Modal aberto={modo === 'criar' || modo === 'editar'} titulo={modo === 'editar' ? 'Editar produto' : 'Novo produto'} onFechar={fechar}>
        {modo === 'criar' || modo === 'editar' ? (
          <ProdutoForm key={alvo?.id ?? 'novo'} produto={modo === 'editar' ? alvo : null} aGuardar={guardar} onCancelar={fechar} erroApi={erroApi} />
        ) : null}
      </Modal>

      <Modal aberto={modo === 'desativar'} titulo="Desativar produto" onFechar={fechar}>
        <div className="flex flex-col gap-4">
          {erroApi ? <AlertaErro mensagem={erroApi.message} /> : null}
          <p className="text-sm text-slate-600">
            O produto «{alvo?.nome}» deixa de aparecer no catálogo. Os pedidos já feitos mantêm-se.
          </p>
          <div className="flex justify-end gap-3">
            <Button variante="secundario" onClick={fechar} disabled={aDesativar}>Cancelar</Button>
            <Button variante="perigo" onClick={confirmarDesativar} disabled={aDesativar}>
              {aDesativar ? 'A desativar…' : 'Desativar'}
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
