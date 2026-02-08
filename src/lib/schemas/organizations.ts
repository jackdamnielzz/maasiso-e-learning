import { z } from "zod";

export const createOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(200),
});

export const createTeamSchema = z.object({
  name: z.string().trim().min(2).max(200),
});

export const assignSeatSchema = z.object({
  seatLicenseId: z.string().uuid(),
  userId: z.string().uuid(),
});
