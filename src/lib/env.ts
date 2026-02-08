import { z } from "zod";

const serverSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  MOLLIE_API_KEY: z.string().min(1).optional(),
  MOLLIE_WEBHOOK_SECRET: z.string().min(1).optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  APP_BASE_URL: z.string().url().optional(),
});

type ServerEnv = z.infer<typeof serverSchema>;

const parsed = serverSchema.safeParse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  MOLLIE_API_KEY: process.env.MOLLIE_API_KEY,
  MOLLIE_WEBHOOK_SECRET: process.env.MOLLIE_WEBHOOK_SECRET,
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  APP_BASE_URL: process.env.APP_BASE_URL,
});

const safeEnv: ServerEnv = parsed.success ? parsed.data : {};

export const env = {
  NEXT_PUBLIC_SUPABASE_URL: safeEnv.NEXT_PUBLIC_SUPABASE_URL ?? "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: safeEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  SUPABASE_SERVICE_ROLE_KEY: safeEnv.SUPABASE_SERVICE_ROLE_KEY ?? "",
  MOLLIE_API_KEY: safeEnv.MOLLIE_API_KEY ?? "",
  MOLLIE_WEBHOOK_SECRET: safeEnv.MOLLIE_WEBHOOK_SECRET ?? "",
  RESEND_API_KEY: safeEnv.RESEND_API_KEY ?? "",
  APP_BASE_URL: safeEnv.APP_BASE_URL ?? "http://localhost:3000",
} as const;

export function requireEnv(key: keyof typeof env): string {
  const value = env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
}
