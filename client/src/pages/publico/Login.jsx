import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { ErroApi } from '../../api/httpClient.js';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import AlertaErro from '../../components/ui/AlertaErro.jsx';
import { ROTA_INICIAL } from '../../utils/constants.js';

export default function Login() {
  const { utilizador, entrar } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [palavraPasse, setPalavraPasse] = useState('');
  const [erro, setErro] = useState(null);
  const [aEnviar, setAEnviar] = useState(false);

  // Volta à página pedida antes do login, se existir; senão à entrada do papel.
  // O destino é calculado aqui e não num navigate() posterior, porque este Navigate
  // dispara assim que `utilizador` fica preenchido.
  if (utilizador) {
    return <Navigate to={location.state?.de ?? ROTA_INICIAL[utilizador.papel]} replace />;
  }

  async function submeter(evento) {
    evento.preventDefault();
    setErro(null);
    setAEnviar(true);
    try {
      await entrar({ email, palavraPasse });
    } catch (err) {
      setErro(err instanceof ErroApi ? err : new ErroApi('Não foi possível entrar. Tente novamente.', 0));
      setAEnviar(false);
    }
  }

  return (
    <section className="mx-auto flex max-w-md flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-agro-900">Entrar</h1>
        <p className="text-sm text-slate-600">Aceda à sua conta Circle-Agro.</p>
      </div>

      {erro ? <AlertaErro mensagem={erro.message} /> : null}

      <form onSubmit={submeter} noValidate className="flex flex-col gap-4">
        <Input id="login-email" type="email" label="Email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        <Input id="login-palavra-passe" type="password" label="Palavra-passe" value={palavraPasse} onChange={(e) => setPalavraPasse(e.target.value)} autoComplete="current-password" required />
        <Button tipo="submit" disabled={aEnviar}>
          {aEnviar ? 'A entrar…' : 'Entrar'}
        </Button>
      </form>

      <p className="text-sm text-slate-600">
        Ainda não tem conta? <Link to="/registar" className="font-medium text-agro-700 hover:underline">Criar conta</Link>
      </p>
    </section>
  );
}
