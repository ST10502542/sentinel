export type ErrorCode = "NOT_FOUND" | "VALIDATION";

export class AppError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const notFound = () => new AppError("NOT_FOUND", "Not found");
export const validation = (fieldErrors: Record<string, string[]>, message = "Invalid input") =>
  new AppError("VALIDATION", message, fieldErrors);
