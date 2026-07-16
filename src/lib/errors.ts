export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const BadRequest = (message: string) =>
  new AppError(400, "bad_request", message);

export const Forbidden = (message = "staff role required") =>
  new AppError(403, "forbidden", message);

export const NotFound = (message = "not found") =>
  new AppError(404, "not_found", message);

export const Conflict = (message: string) =>
  new AppError(409, "conflict", message);
