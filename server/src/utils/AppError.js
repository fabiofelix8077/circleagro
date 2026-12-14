export class AppError extends Error {
  constructor(mensagem, estado = 400, detalhes = undefined) {
    super(mensagem);
    this.name = 'AppError';
    this.estado = estado;
    this.detalhes = detalhes;
  }
}
