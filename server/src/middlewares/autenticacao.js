import jwt from 'jsonwebtoken';
import { verificarToken } from '../services/auth.service.js';
import { AppError } from '../utils/AppError.js';

// Exige um token Bearer válido e expõe o utilizador em req.utilizador.
export function autenticar(req, res, next) {
  const [esquema, token] = (req.headers.authorization ?? '').split(' ');
  if (esquema !== 'Bearer' || !token) {
    return next(new AppError('Autenticação necessária.', 401));
  }

  try {
    const { sub, papel } = verificarToken(token);
    req.utilizador = { id: Number(sub), papel };
    return next();
  } catch (err) {
    // TokenExpiredError também herda de JsonWebTokenError.
    if (err instanceof jwt.JsonWebTokenError) {
      return next(new AppError('Sessão inválida ou expirada.', 401));
    }
    return next(err);
  }
}
