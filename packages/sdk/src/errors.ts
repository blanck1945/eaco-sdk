export class EacoApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: unknown,
  ) {
    super(message);
    this.name = 'EacoApiError';
  }
}

export class EacoNotApprovedError extends Error {
  constructor(message = 'No hay aprobación Éaco vigente') {
    super(message);
    this.name = 'EacoNotApprovedError';
  }
}
