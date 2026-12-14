import { Link } from 'react-router-dom';
import EmptyState from '../components/ui/EmptyState.jsx';
import { classesBotao } from '../components/ui/Button.jsx';

export default function NaoEncontrado() {
  return (
    <EmptyState
      titulo="Página não encontrada"
      descricao="O endereço que procura não existe ou foi movido."
      acao={<Link to="/" className={classesBotao('primario')}>Voltar ao início</Link>}
    />
  );
}
