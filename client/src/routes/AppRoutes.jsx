import { Route, Routes } from 'react-router-dom';
import Navbar from '../components/layout/Navbar.jsx';
import Carrinho from '../pages/comprador/Carrinho.jsx';
import Catalogo from '../pages/comprador/Catalogo.jsx';
import MeusPedidos from '../pages/comprador/MeusPedidos.jsx';
import NaoEncontrado from '../pages/NaoEncontrado.jsx';
import Home from '../pages/publico/Home.jsx';
import Login from '../pages/publico/Login.jsx';
import Registo from '../pages/publico/Registo.jsx';
import Encomendas from '../pages/vendedor/Encomendas.jsx';
import MeusProdutos from '../pages/vendedor/MeusProdutos.jsx';
import Painel from '../pages/vendedor/Painel.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';

export default function AppRoutes() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/entrar" element={<Login />} />
          <Route path="/registar" element={<Registo />} />
          <Route
            path="/catalogo"
            element={
              <ProtectedRoute papel="comprador">
                <Catalogo />
              </ProtectedRoute>
            }
          />
          <Route
            path="/carrinho"
            element={
              <ProtectedRoute papel="comprador">
                <Carrinho />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pedidos"
            element={
              <ProtectedRoute papel="comprador">
                <MeusPedidos />
              </ProtectedRoute>
            }
          />
          <Route
            path="/encomendas"
            element={
              <ProtectedRoute papel="vendedor">
                <Encomendas />
              </ProtectedRoute>
            }
          />
          <Route
            path="/painel"
            element={
              <ProtectedRoute papel="vendedor">
                <Painel />
              </ProtectedRoute>
            }
          />
          <Route
            path="/meus-produtos"
            element={
              <ProtectedRoute papel="vendedor">
                <MeusProdutos />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NaoEncontrado />} />
        </Routes>
      </main>
    </div>
  );
}
