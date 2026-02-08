import { ApiError } from "@/lib/api/errors";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { sha256 } from "@/lib/security/hash";
import type { ApiKeyContext } from "@/lib/types/domain";

export async function verifyApiKeyFromRequest(request: Request): Promise<ApiKeyContext> {
  const token = request.headers.get("x-api-key");
  if (!token) {
    throw new ApiError(401, "Missing API key");
  }

  const keyHash = sha256(token);
  const admin = getSupabaseAdminClient();

  const { data, error } = await admin
    .from("api_keys")
    .select("id,organization_id,scopes,revoked_at,expires_at")
    .eq("key_hash", keyHash)
    .is("revoked_at", null)
    .maybeSingle();

  if (error || !data) {
    throw new ApiError(401, "Invalid API key");
  }

  if (data.expires_at && new Date(data.expires_at) < new Date()) {
    throw new ApiError(401, "API key expired");
  }

  await admin.from("api_access_logs").insert({
    api_key_id: data.id,
    path: new URL(request.url).pathname,
    method: request.method,
  });

  return {
    id: data.id,
    organizationId: data.organization_id,
    scopes: data.scopes ?? [],
  };
}

export function requireScope(scopes: string[], requiredScope: string) {
  if (!scopes.includes(requiredScope)) {
    throw new ApiError(403, `Missing required scope: ${requiredScope}`);
  }
}
