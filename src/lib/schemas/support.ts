import { z } from "zod";

export const createSupportTicketSchema = z.object({
  courseId: z.string().uuid().optional(),
  subject: z.string().trim().min(5).max(180),
  message: z.string().trim().min(10).max(5000),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
});
