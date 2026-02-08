import { ok } from "@/lib/api/response";
import { isSupabaseConfigured } from "@/lib/db/supabase-admin";

export async function GET() {
  return ok({
    service: "maasiso-elearning-api",
    status: "ok",
    supabaseConfigured: isSupabaseConfigured(),
    timestamp: new Date().toISOString(),
  });
}
