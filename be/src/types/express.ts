import type { user_role } from "../generated/prisma/enums.js";

export interface AuthenticatedUser {
  id: string;
  role: user_role;
}

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthenticatedUser;
  }
}
