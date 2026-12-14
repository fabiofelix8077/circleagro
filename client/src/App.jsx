import { AuthProvider } from './context/AuthContext.jsx';
import { CarrinhoProvider } from './context/CarrinhoContext.jsx';
import AppRoutes from './routes/AppRoutes.jsx';

export default function App() {
  return (
    <AuthProvider>
      <CarrinhoProvider>
        <AppRoutes />
      </CarrinhoProvider>
    </AuthProvider>
  );
}
