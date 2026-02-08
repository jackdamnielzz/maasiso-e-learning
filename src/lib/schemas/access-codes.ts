import { z } from "zod";

export const redeemAccessCodeSchema = z.object({
  code: z.string().trim().min(6).max(64),
});
