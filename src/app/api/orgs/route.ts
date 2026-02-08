import { parseJson } from "@/lib/api/json";
import { created, fail } from "@/lib/api/response";
import { getAuthContext, requireRole, requireTwoFactor } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { createOrganizationSchema } from "@/lib/schemas/organizations";
import { writeAuditLog } from "@/lib/services/audit";

export async function POST(request: Request) {
  try {
    const auth = await getAuthContext();
    requireRole(auth.profile.role, ["admin"]);
    requireTwoFactor(auth.profile.role, auth.profile.two_factor_enabled);

    const payload = await parseJson(request, createOrganizationSchema);
    const admin = getSupabaseAdminClient();

    const { data: organization, error } = await admin
      .from("organizations")
      .insert({ name: payload.name, created_by: auth.userId })
      .select("id,name,created_at")
      .single();

    if (error || !organization) {
      throw error;
    }

    await admin.from("organization_members").insert({
      organization_id: organization.id,
      user_id: auth.userId,
      role: "org_admin",
    });

    await admin
      .from("profiles")
      .update({ organization_id: organization.id })
      .eq("id", auth.userId);

    await writeAuditLog({
      actorId: auth.userId,
      action: "organization_created",
      entityType: "organization",
      entityId: organization.id,
    });

    return created(organization);
  } catch (error) {
    return fail(error);
  }
}
