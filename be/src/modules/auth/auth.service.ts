import { supabaseAuth } from "../../lib/supabase.js";
import { AppError } from "../../middlewares/error-handler.middleware.js";
import type { AuthenticatedUser } from "../../types/express.js";
import { tokenClaimsSchema } from "../../validators/auth.validator.js";
import AuthRepo from "./auth.repo.js";

const sessionExpired = () => {
  return new AppError(401, "UNAUTHENTICATED", "Sesi kamu sudah berakhir. Silakan login lagi.");
};

const isAuthUnavailable = (status?: number) => !status || status === 429 || status >= 500;

const readClaims = async (token: string) => {
  try {
    return await supabaseAuth.getClaims(token);
  } catch {
    throw sessionExpired();
  }
};

class AuthService {
  static authenticate = async (token: string): Promise<AuthenticatedUser> => {
    const { data, error } = await readClaims(token);
    if (error && isAuthUnavailable(error.status)) {
      throw new AppError(503, "AUTH_UNAVAILABLE", "Layanan login sedang bermasalah. Coba lagi sebentar lagi.");
    }

    const claims = tokenClaimsSchema.safeParse(data?.claims);
    if (!claims.success) {
      throw sessionExpired();
    }

    const profile = await AuthRepo.findActiveProfile(claims.data.sub);
    if (!profile) {
      throw sessionExpired();
    }

    return profile;
  };
}

export default AuthService;
