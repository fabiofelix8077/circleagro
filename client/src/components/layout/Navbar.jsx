import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, ShoppingCart, Sprout } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useCarrinho } from '../../hooks/useCarrinho.js';
import Button from '../ui/Button.jsx';

// Cada papel vê só as suas funcionalidades.
const LINKS_POR_PAPEL = {
  comprador: [
    { para: '/catalogo', rotulo: 'Catálogo' },
    { para: '/pedidos', rotulo: 'Meus pedidos' },
  ],
  vendedor: [
    { para: '/painel', rotulo: 'Painel' },
    { para: '/meus-produtos', rotulo: 'Meus produtos' },
    { para: '/encomendas', rotulo: 'Encomendas' },
  ],
};

const ROTULO_PAPEL = { comprador: 'Comprador', vendedor: 'Vendedor' };

export default function Navbar() {
  const { utilizador, estado, sair } = useAuth();
  const { total: itensCarrinho } = useCarrinho();
  const navigate = useNavigate();
  const links = utilizador ? LINKS_POR_PAPEL[utilizador.papel] ?? [] : [];

  function terminarSessao() {
    sair();
    navigate('/');
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav aria-label="Principal" className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-semibold text-agro-900">
          <Sprout className="h-6 w-6 text-agro-600" aria-hidden="true" />
          Circle-Agro
        </Link>

        <div className="flex flex-wrap items-center gap-4 text-sm">
          {links.map((link) => (
            <NavLink
              key={link.para}
              to={link.para}
              className={({ isActive }) =>
                isActive ? 'font-semibold text-agro-700' : 'text-slate-600 hover:text-agro-700'
              }
            >
              {link.rotulo}
            </NavLink>
          ))}

          {utilizador?.papel === 'comprador' ? (
            <NavLink to="/carrinho" className="inline-flex items-center gap-1.5 text-slate-600 hover:text-agro-700">
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              Carrinho
              <span aria-label={`${itensCarrinho} itens no carrinho`} className="rounded-full bg-agro-600 px-2 py-0.5 text-xs font-semibold text-white">
                {itensCarrinho}
              </span>
            </NavLink>
          ) : null}

          {utilizador ? (
            <>
              <span className="text-slate-500">
                {utilizador.nome} · {ROTULO_PAPEL[utilizador.papel]}
              </span>
              <Button variante="secundario" onClick={terminarSessao}>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sair
              </Button>
            </>
          ) : estado === 'pronto' ? (
            <>
              <Link to="/entrar" className="text-slate-600 hover:text-agro-700">
                Entrar
              </Link>
              <Link to="/registar" className="text-slate-600 hover:text-agro-700">
                Criar conta
              </Link>
            </>
          ) : null}
        </div>
      </nav>
    </header>
  );
}
