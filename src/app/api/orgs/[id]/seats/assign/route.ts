import { ApiError } from "@/lib/api/errors";
import { parseJson } from "@/lib/api/json";
import { created, fail } from "@/lib/api/response";
import { getAuthContext, requireTwoFactor } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { assignSeatSchema } from "@/lib/schemas/organizations";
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

    const payload = await parseJson(request, assignSeatSchema);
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

    const { data: seat, error: seatError } = await admin
      .from("seat_licenses")
      .select("id,organization_id,course_id,assigned_to")
      .eq("id", payload.seatLicenseId)
      .single();

    if (seatError || !seat) {
      throw new ApiError(404, "Seat license not found", seatError);
    }

    if (seat.organization_id !== id) {
      throw new ApiError(403, "Seat license does not belong to this organization");
    }

    if (seat.assigned_to) {
      throw new ApiError(409, "Seat license already assigned");
    }

    await admin
      .from("seat_licenses")
      .update({
        assigned_to: payload.userId,
        assigned_at: new Date().toISOString(),
      })
      .eq("id", seat.id);

    await admin
      .from("seat_assignments")
      .insert({
        seat_license_id: seat.id,
        user_id: payload.userId,
        assigned_by: auth.userId,
      });

    await admin
      .from("enrollments")
      .upsert(
        {
          user_id: payload.userId,
          organization_id: id,
          course_id: seat.course_id,
          source: "seat",
          status: "active",
          granted_at: new Date().toISOString(),
        },
        { onConflict: "user_id,course_id" },
      );

    await writeAuditLog({
      actorId: auth.userId,
      action: "seat_assigned",
      entityType: "seat_license",
      entityId: seat.id,
      context: {
        organizationId: id,
        assignedUserId: payload.userId,
      },
    });

    return created({
      seatLicenseId: seat.id,
      assignedUserId: payload.userId,
      courseId: seat.course_id,
    });
  } catch (error) {
    return fail(error);
  }
}
