import { ApiError } from "@/lib/api/errors";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { env } from "@/lib/env";
import type { AuthContext, OrgRole, Role } from "@/lib/types/domain";

export async function getOptionalAuthContext(): Promise<AuthContext | null> {
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id,full_name,member_code,role,organization_id,two_factor_enabled")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email ?? null,
    profile,
  };
}

export async function getAuthContext(): Promise<AuthContext> {
  const context = await getOptionalAuthContext();
  if (!context) {
    throw new ApiError(401, "Authentication required");
  }
  return context;
}

export function requireRole(role: Role, allowed: Role[]) {
  if (!allowed.includes(role)) {
    throw new ApiError(403, "You do not have permission for this action");
  }
}

export function requireOrgRole(role: OrgRole, allowed: OrgRole[]) {
  if (!allowed.includes(role)) {
    throw new ApiError(403, "Organization permission denied");
  }
}

export function requireTwoFactor(role: Role, twoFactorEnabled: boolean) {
  if ((role === "admin" || role === "trainer") && !twoFactorEnabled) {
    throw new ApiError(403, "Two-factor authentication is required for this role");
  }
}
