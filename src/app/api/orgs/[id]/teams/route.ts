import { ApiError } from "@/lib/api/errors";
import { parseJson } from "@/lib/api/json";
import { created, fail } from "@/lib/api/response";
import { getAuthContext, requireTwoFactor } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { createTeamSchema } from "@/lib/schemas/organizations";
import { writeAuditLog } from "@/lib/services/audit";

interface Params {
  params: Promise<{
    id: string;
  }>;
}

export async function POST(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const auth = await getAuthContext();
    requireTwoFactor(auth.profile.role, auth.profile.two_factor_enabled);

    const payload = await parseJson(request, createTeamSchema);
    const admin = getSupabaseAdminClient();

    const { data: member } = await admin
      .from("organization_members")
      .select("role")
      .eq("organization_id", id)
      .eq("user_id", auth.userId)
      .maybeSingle();

    const isGlobalAdmin = auth.profile.role === "admin";
    const hasOrgPermission = member?.role === "org_admin" || member?.role === "manager";

    if (!isGlobalAdmin && !hasOrgPermission) {
      throw new ApiError(403, "Organization permission denied");
    }

    const { data: team, error } = await admin
      .from("teams")
      .insert({
        organization_id: id,
        name: payload.name,
        created_by: auth.userId,
      })
      .select("id,name,organization_id")
      .single();

    if (error || !team) {
      throw error;
    }

    await admin.from("team_members").insert({
      team_id: team.id,
      user_id: auth.userId,
    });

    await writeAuditLog({
      actorId: auth.userId,
      action: "team_created",
      entityType: "team",
      entityId: team.id,
      context: {
        organizationId: id,
      },
    });

    return created(team);
  } catch (error) {
    return fail(error);
  }
}
