import { useState } from 'react';
import Button from '../ui/Button.jsx';
import Input from '../ui/Input.jsx';
import AlertaErro from '../ui/AlertaErro.jsx';
import { CATEGORIAS, UNIDADES } from '../../utils/constants.js';

const VAZIO = {
  nome: '',
  categoria: CATEGORIAS[0],
  descricao: '',
  unidade: UNIDADES[0],
  precoKz: '',
  quantidadeDisponivel: '0',
  provincia: '',
  ativo: true,
};

// Converte um produto da API para os valores do formulário.
function paraFormulario(produto) {
  return {
    nome: produto.nome,
    categoria: produto.categoria,
    descricao: produto.descricao ?? '',
    unidade: produto.unidade,
    precoKz: String(produto.preco_kz),
    quantidadeDisponivel: String(produto.quantidade_disponivel),
    provincia: produto.provincia ?? '',
    ativo: produto.ativo,
  };
}

// Formulário de criação (sem `produto`) e de edição (com `produto`).
// `erroApi` é o ErroApi da última tentativa: os detalhes por campo aparecem junto de cada campo.
export default function ProdutoForm({ produto = null, aGuardar, onCancelar, erroApi = null }) {
  const [valores, setValores] = useState(() => (produto ? paraFormulario(produto) : VAZIO));
  const [aEnviar, setAEnviar] = useState(false);
  const detalhes = erroApi?.detalhes ?? {};

  function alterar(campo) {
    return (evento) => {
      const valor = evento.target.type === 'checkbox' ? evento.target.checked : evento.target.value;
      setValores((atuais) => ({ ...atuais, [campo]: valor }));
    };
  }

  async function submeter(evento) {
    evento.preventDefault();
    setAEnviar(true);
    try {
      await aGuardar(valores);
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <form onSubmit={submeter} noValidate className="flex flex-col gap-4">
      {erroApi && !erroApi.detalhes ? <AlertaErro mensagem={erroApi.message} /> : null}

      <Input id="produto-nome" label="Nome do produto" value={valores.nome} onChange={alterar('nome')} erro={detalhes.nome} required />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input id="produto-categoria" as="select" label="Categoria" value={valores.categoria} onChange={alterar('categoria')} erro={detalhes.categoria}>
          {CATEGORIAS.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </Input>
        <Input id="produto-unidade" as="select" label="Unidade" value={valores.unidade} onChange={alterar('unidade')} erro={detalhes.unidade}>
          {UNIDADES.map((u) => (
            <option key={u} value={u}>{u}</option>
          ))}
        </Input>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input id="produto-preco" type="number" min="0" step="0.01" label="Preço (Kz)" value={valores.precoKz} onChange={alterar('precoKz')} erro={detalhes.precoKz} required />
        <Input id="produto-quantidade" type="number" min="0" step="1" label="Quantidade disponível" value={valores.quantidadeDisponivel} onChange={alterar('quantidadeDisponivel')} erro={detalhes.quantidadeDisponivel} />
      </div>

      <Input id="produto-provincia" label="Província" value={valores.provincia} onChange={alterar('provincia')} erro={detalhes.provincia} />

      <Input id="produto-descricao" as="textarea" rows={3} label="Descrição" value={valores.descricao} onChange={alterar('descricao')} erro={detalhes.descricao} />

      {produto ? (
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={valores.ativo} onChange={alterar('ativo')} className="h-4 w-4 rounded border-slate-300 text-agro-600" />
          Produto visível no catálogo
        </label>
      ) : null}

      <div className="flex justify-end gap-3 pt-2">
        <Button variante="secundario" onClick={onCancelar} disabled={aEnviar}>
          Cancelar
        </Button>
        <Button tipo="submit" disabled={aEnviar}>
          {aEnviar ? 'A guardar…' : produto ? 'Guardar alterações' : 'Criar produto'}
        </Button>
      </div>
    </form>
  );
}
