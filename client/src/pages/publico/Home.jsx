import { Link, Navigate } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { classesBotao } from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { ROTA_INICIAL } from '../../utils/constants.js';

// Página inicial pública. Um utilizador já autenticado segue directamente para a sua área.
export default function Home() {
  const { utilizador, estado } = useAuth();

  if (estado === 'a-carregar') return <Spinner texto="A verificar a sessão…" />;
  if (utilizador) return <Navigate to={ROTA_INICIAL[utilizador.papel]} replace />;

  return (
    <section className="flex flex-col items-center gap-6 py-12 text-center">
      <Sprout className="h-12 w-12 text-agro-600" aria-hidden="true" />
      <h1 className="text-3xl font-semibold text-agro-900">Circle-Agro</h1>
      <p className="max-w-xl text-slate-600">
        Plataforma de economia agrícola em Angola. Compre excedentes agrícolas ou venda a sua produção, com preços em Kwanza.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/registar" className={classesBotao('primario')}>Criar conta</Link>
        <Link to="/entrar" className={classesBotao('secundario')}>Entrar</Link>
      </div>
    </section>
  );
}
