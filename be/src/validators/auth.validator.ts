import { z } from "zod";

export const tokenClaimsSchema = z.object({
  sub: z.uuid(),
});
