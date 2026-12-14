// Aplica um validador ao corpo do pedido. O validador devolve os dados normalizados
// ou lança AppError (400) com o detalhe por campo.
export function validar(validador) {
  return (req, res, next) => {
    try {
      req.body = validador(req.body);
      return next();
    } catch (err) {
      return next(err);
    }
  };
}
