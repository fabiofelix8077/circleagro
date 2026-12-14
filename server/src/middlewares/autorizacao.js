import { AppError } from '../utils/AppError.js';

// Restringe uma rota aos papéis indicados. Deve correr depois de `autenticar`.
export function exigirPapel(...papeisPermitidos) {
  return (req, res, next) => {
    if (!req.utilizador) {
      return next(new AppError('Autenticação necessária.', 401));
    }
    if (!papeisPermitidos.includes(req.utilizador.papel)) {
      return next(new AppError('Esta funcionalidade não está disponível para o seu tipo de conta.', 403));
    }
    return next();
  };
}
