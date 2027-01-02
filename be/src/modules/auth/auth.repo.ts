import { prisma } from "../../lib/prisma.js";

class AuthRepo {
  static findActiveProfile = async (id: string) => {
    return prisma.profiles.findFirst({
      where: { id, deleted_at: null },
      select: { id: true, role: true },
    });
  };
}

export default AuthRepo;
