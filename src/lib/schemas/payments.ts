import { z } from "zod";

export const createPaymentSchema = z.object({
  courseId: z.string().uuid(),
  couponCode: z.string().trim().min(3).max(64).optional(),
});

export const mollieWebhookSchema = z.object({
  id: z.string().min(1),
});
