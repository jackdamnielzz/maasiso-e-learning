import { parseJson } from "@/lib/api/json";
import { created, fail } from "@/lib/api/response";
import { getAuthContext, requireRole } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { updateLessonProgressSchema } from "@/lib/schemas/learning";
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
    requireRole(auth.profile.role, ["student", "trainer", "admin"]);

    const payload = await parseJson(request, updateLessonProgressSchema);
    const admin = getSupabaseAdminClient();

    const { data: progress, error } = await admin
      .from("lesson_progress")
      .upsert(
        {
          user_id: auth.userId,
          lesson_id: id,
          progress_percent: payload.progressPercent,
          completed_at: payload.progressPercent >= 100 ? new Date().toISOString() : null,
        },
        { onConflict: "user_id,lesson_id" },
      )
      .select("id,lesson_id,progress_percent,completed_at")
      .single();

    if (error || !progress) {
      throw error;
    }

    await writeAuditLog({
      actorId: auth.userId,
      action: "lesson_progress_updated",
      entityType: "lesson",
      entityId: id,
      context: {
        progressPercent: payload.progressPercent,
      },
    });

    return created({
      id: progress.id,
      lessonId: progress.lesson_id,
      progressPercent: progress.progress_percent,
      completedAt: progress.completed_at,
    });
  } catch (error) {
    return fail(error);
  }
}
