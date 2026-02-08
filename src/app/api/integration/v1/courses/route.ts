import { fail, ok } from "@/lib/api/response";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { requireScope, verifyApiKeyFromRequest } from "@/lib/security/api-keys";

export async function GET(request: Request) {
  try {
    const apiKey = await verifyApiKeyFromRequest(request);
    requireScope(apiKey.scopes, "reports:courses:read");

    const admin = getSupabaseAdminClient();
    const query = admin
      .from("courses")
      .select("id,title,slug,status,price_cents,created_at")
      .eq("status", "published")
      .order("created_at", { ascending: false });

    const { data: courses, error } = await query;

    if (error) {
      throw error;
    }

    return ok({
      count: courses?.length ?? 0,
      items: courses ?? [],
    });
  } catch (error) {
    return fail(error);
  }
}
