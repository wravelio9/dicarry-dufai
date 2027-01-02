import type { ErrorRequestHandler, RequestHandler, Response } from "express";
import { ZodError } from "zod";

export class AppError extends Error {
  readonly status: number;
  readonly code: string;
  readonly field?: string;

  constructor(status: number, code: string, message: string, field?: string) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.field = field;
  }
}

const sendError = (res: Response, status: number, code: string, message: string, field?: string) => {
  res.status(status).json({ error: { code, message, field } });
};

const toField = (path: PropertyKey[]) => {
  const field = path.reduce<string>((result, key) => {
    if (typeof key === "number") return `${result}[${key}]`;
    return result ? `${result}.${String(key)}` : String(key);
  }, "");

  return field || undefined;
};

const readBodyError = (err: unknown) => {
  if (typeof err !== "object" || err === null || !("status" in err)) return undefined;

  const { status } = err;
  if (typeof status !== "number" || status < 400 || status > 499) return undefined;

  return { status, type: "type" in err ? err.type : undefined };
};

const toLog = (err: unknown) => {
  if (!(err instanceof Error)) return "Error tidak dikenal";
  if (err.name !== "PrismaClientValidationError") return err.stack;

  const reason = err.message.split("\n").at(-1);
  const frames = err.stack?.split("\n").filter((line) => line.startsWith("    at ")) ?? [];
  return [`${err.name}: ${reason}`, ...frames].join("\n");
};

export const notFoundHandler: RequestHandler = (req, res) => {
  sendError(res, 404, "NOT_FOUND", `Tidak ada endpoint ${req.method} ${req.path}.`);
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof AppError) {
    sendError(res, err.status, err.code, err.message, err.field);
    return;
  }

  if (err instanceof ZodError) {
    const [issue] = err.issues;
    sendError(res, 400, "VALIDATION_ERROR", issue.message, toField(issue.path));
    return;
  }

  const bodyError = readBodyError(err);
  if (bodyError?.type === "entity.parse.failed") {
    sendError(res, 400, "VALIDATION_ERROR", "Body request bukan JSON yang valid.");
    return;
  }

  if (bodyError?.type === "entity.too.large") {
    sendError(res, 413, "PAYLOAD_TOO_LARGE", "Data yang dikirim terlalu besar.");
    return;
  }

  if (bodyError) {
    sendError(res, bodyError.status, "BAD_REQUEST", "Permintaan tidak bisa dibaca.");
    return;
  }

  console.error(toLog(err));
  sendError(res, 500, "INTERNAL_ERROR", "Terjadi kesalahan pada server. Coba lagi beberapa saat lagi.");
};
