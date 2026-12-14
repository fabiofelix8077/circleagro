import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { ErroApi } from '../../api/httpClient.js';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import AlertaErro from '../../components/ui/AlertaErro.jsx';
import { ROTA_INICIAL } from '../../utils/constants.js';

const VAZIO = { nome: '', email: '', telefone: '', palavraPasse: '', papel: 'comprador', provincia: '', municipio: '' };

export default function Registo() {
  const { utilizador, registar } = useAuth();
  const navigate = useNavigate();
  const [valores, setValores] = useState(VAZIO);
  const [erro, setErro] = useState(null);
  const [aEnviar, setAEnviar] = useState(false);

  if (utilizador) return <Navigate to={ROTA_INICIAL[utilizador.papel]} replace />;

  function alterar(campo) {
    return (evento) => setValores((atuais) => ({ ...atuais, [campo]: evento.target.value }));
  }

  async function submeter(evento) {
    evento.preventDefault();
    setErro(null);
    setAEnviar(true);
    try {
      const dados = await registar(valores);
      navigate(ROTA_INICIAL[dados.papel], { replace: true });
    } catch (err) {
      setErro(err instanceof ErroApi ? err : new ErroApi('Não foi possível criar a conta. Tente novamente.', 0));
      setAEnviar(false);
    }
  }

  const detalhes = erro?.detalhes ?? {};

  return (
    <section className="mx-auto flex max-w-lg flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-agro-900">Criar conta</h1>
        <p className="text-sm text-slate-600">Escolha se compra ou vende. Cada conta tem um único tipo.</p>
      </div>

      {erro && !erro.detalhes ? <AlertaErro mensagem={erro.message} /> : null}

      <form onSubmit={submeter} noValidate className="flex flex-col gap-4">
        <Input id="registo-nome" label="Nome completo" value={valores.nome} onChange={alterar('nome')} erro={detalhes.nome} autoComplete="name" required />
        <Input id="registo-email" type="email" label="Email" value={valores.email} onChange={alterar('email')} erro={detalhes.email} autoComplete="email" required />
        <Input id="registo-telefone" type="tel" label="Telefone (opcional)" value={valores.telefone} onChange={alterar('telefone')} erro={detalhes.telefone} autoComplete="tel" />
        <Input id="registo-palavra-passe" type="password" label="Palavra-passe (mín. 8 caracteres)" value={valores.palavraPasse} onChange={alterar('palavraPasse')} erro={detalhes.palavraPasse} autoComplete="new-password" required />

        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-medium text-slate-700">Tipo de conta</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { valor: 'comprador', titulo: 'Comprador', descricao: 'Procuro produtos agrícolas.' },
              { valor: 'vendedor', titulo: 'Vendedor', descricao: 'Tenho excedentes para vender.' },
            ].map((opcao) => (
              <label
                key={opcao.valor}
                className={`flex cursor-pointer flex-col gap-1 rounded-lg border p-3 text-sm ${valores.papel === opcao.valor ? 'border-agro-600 bg-agro-50' : 'border-slate-300'}`}
              >
                <span className="flex items-center gap-2 font-medium text-slate-900">
                  <input type="radio" name="papel" value={opcao.valor} checked={valores.papel === opcao.valor} onChange={alterar('papel')} className="text-agro-600" />
                  {opcao.titulo}
                </span>
                <span className="text-slate-600">{opcao.descricao}</span>
              </label>
            ))}
          </div>
          {detalhes.papel ? <p className="text-sm text-red-600">{detalhes.papel}</p> : null}
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input id="registo-provincia" label="Província" value={valores.provincia} onChange={alterar('provincia')} erro={detalhes.provincia} />
          <Input id="registo-municipio" label="Município" value={valores.municipio} onChange={alterar('municipio')} erro={detalhes.municipio} />
        </div>

        <Button tipo="submit" disabled={aEnviar}>
          {aEnviar ? 'A criar conta…' : 'Criar conta'}
        </Button>
      </form>

      <p className="text-sm text-slate-600">
        Já tem conta? <Link to="/entrar" className="font-medium text-agro-700 hover:underline">Entrar</Link>
      </p>
    </section>
  );
}
