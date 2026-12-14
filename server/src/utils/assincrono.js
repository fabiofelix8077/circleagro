// Express 4 não encaminha para o handler de erros as promessas rejeitadas.
// Este wrapper passa-as ao next().
export function assincrono(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}
