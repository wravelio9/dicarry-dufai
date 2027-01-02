import type { NextFunction, Request, Response } from "express";
import AuthService from "../modules/auth/auth.service.js";
import type { AuthenticatedUser } from "../types/express.js";
import { AppError } from "./error-handler.middleware.js";

export const requireAuth = async (req: Request, _res: Response, next: NextFunction) => {
  const [scheme, token, ...rest] = req.headers.authorization?.split(" ") ?? [];
  if (scheme !== "Bearer" || !token || rest.length > 0) {
    throw new AppError(401, "UNAUTHENTICATED", "Silakan login terlebih dahulu.");
  }

  req.user = await AuthService.authenticate(token);
  next();
};

export const requireRole = (role: AuthenticatedUser["role"]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (req.user?.role !== role) {
      throw new AppError(403, "FORBIDDEN", "Kamu tidak punya akses ke fitur ini.");
    }
    next();
  };
};
