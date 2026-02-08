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
    const { data: courses, error } = await admin
      .from("courses")
      .select("id,title,price_cents,status,created_at")
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    const csv = toCsv({
      headers: ["id", "title", "price_cents", "status", "created_at"],
      rows: (courses ?? []).map((course) => [
        course.id,
        course.title,
        course.price_cents,
        course.status,
        course.created_at,
      ]),
    });

    return csvResponse(csv, "courses-report.csv");
  } catch (error) {
    return fail(error);
  }
}
