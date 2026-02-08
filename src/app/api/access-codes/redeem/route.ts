import { ApiError } from "@/lib/api/errors";
import { parseJson } from "@/lib/api/json";
import { created, fail } from "@/lib/api/response";
import { getAuthContext, requireRole } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { redeemAccessCodeSchema } from "@/lib/schemas/access-codes";
import { writeAuditLog } from "@/lib/services/audit";

export async function POST(request: Request) {
  try {
    const auth = await getAuthContext();
    requireRole(auth.profile.role, ["student", "trainer", "admin"]);

    const payload = await parseJson(request, redeemAccessCodeSchema);
    const admin = getSupabaseAdminClient();

    const { data: accessCode, error: codeError } = await admin
      .from("access_codes")
      .select("id,course_id,redeemed_by,expires_at")
      .eq("code", payload.code)
      .single();

    if (codeError || !accessCode) {
      throw new ApiError(404, "Access code not found");
    }

    if (accessCode.redeemed_by) {
      throw new ApiError(409, "Access code has already been redeemed");
    }

    if (accessCode.expires_at && new Date(accessCode.expires_at) < new Date()) {
      throw new ApiError(410, "Access code has expired");
    }

    await admin
      .from("enrollments")
      .upsert(
        {
          user_id: auth.userId,
          course_id: accessCode.course_id,
          source: "code",
          status: "active",
          granted_at: new Date().toISOString(),
        },
        { onConflict: "user_id,course_id" },
      );

    await admin
      .from("access_codes")
      .update({ redeemed_by: auth.userId, redeemed_at: new Date().toISOString() })
      .eq("id", accessCode.id);

    await writeAuditLog({
      actorId: auth.userId,
      action: "access_code_redeemed",
      entityType: "access_code",
      entityId: accessCode.id,
      context: {
        courseId: accessCode.course_id,
      },
    });

    return created({
      courseId: accessCode.course_id,
      redeemedAt: new Date().toISOString(),
    });
  } catch (error) {
    return fail(error);
  }
}
