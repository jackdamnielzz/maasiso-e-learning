import { fail } from "@/lib/api/response";
import { getAuthContext, requireRole, requireTwoFactor } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { csvResponse, toCsv } from "@/lib/services/reports";

export async function GET() {
  try {
    const auth = await getAuthContext();
    requireRole(auth.profile.role, ["admin", "trainer"]);
    requireTwoFactor(auth.profile.role, auth.profile.two_factor_enabled);

    const admin = getSupabaseAdminClient();

    const { data: enrollments, error } = await admin
      .from("enrollments")
      .select("id,user_id,course_id,status,source,granted_at")
      .order("granted_at", { ascending: false });

    if (error) {
      throw error;
    }

    const csv = toCsv({
      headers: ["id", "user_id", "course_id", "status", "source", "granted_at"],
      rows: (enrollments ?? []).map((enrollment) => [
        enrollment.id,
        enrollment.user_id,
        enrollment.course_id,
        enrollment.status,
        enrollment.source,
        enrollment.granted_at,
      ]),
    });

    return csvResponse(csv, "progress-report.csv");
  } catch (error) {
    return fail(error);
  }
}
