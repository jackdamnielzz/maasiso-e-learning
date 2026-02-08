import { fail, ok } from "@/lib/api/response";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { requireScope, verifyApiKeyFromRequest } from "@/lib/security/api-keys";

export async function GET(request: Request) {
  try {
    const apiKey = await verifyApiKeyFromRequest(request);
    requireScope(apiKey.scopes, "reports:enrollments:read");

    const admin = getSupabaseAdminClient();
    let query = admin
      .from("enrollments")
      .select("id,user_id,organization_id,course_id,status,source,granted_at")
      .order("granted_at", { ascending: false })
      .limit(1000);

    if (apiKey.organizationId) {
      query = query.eq("organization_id", apiKey.organizationId);
    }

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    return ok({
      count: data?.length ?? 0,
      items: data ?? [],
    });
  } catch (error) {
    return fail(error);
  }
}
