import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import AlertaErro from '../components/ui/AlertaErro.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { ROTA_INICIAL } from '../utils/constants.js';

// Protege uma rota. Sem sessão vai para /entrar; com o papel errado vai para a entrada do seu papel.
export default function ProtectedRoute({ papel, children }) {
  const { utilizador, estado, tentarNovamente } = useAuth();
  const location = useLocation();

  if (estado === 'a-carregar') {
    return (
      <div className="py-16">
        <Spinner texto="A verificar a sessão…" />
      </div>
    );
  }

  // Sessão guardada mas não validada (API em baixo): não expulsa o utilizador.
  if (estado === 'sem-ligacao') {
    return (
      <div className="py-8">
        <AlertaErro
          mensagem="Não foi possível validar a sua sessão. Verifique a ligação e tente novamente."
          onTentar={tentarNovamente}
        />
      </div>
    );
  }

  if (!utilizador) {
    return <Navigate to="/entrar" replace state={{ de: location.pathname }} />;
  }

  if (papel && utilizador.papel !== papel) {
    return <Navigate to={ROTA_INICIAL[utilizador.papel]} replace />;
  }

  return children;
}
