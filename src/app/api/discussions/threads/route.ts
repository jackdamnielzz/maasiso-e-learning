import { ApiError } from "@/lib/api/errors";
import { parseJson } from "@/lib/api/json";
import { created, fail, ok } from "@/lib/api/response";
import { getAuthContext, requireRole } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { createThreadSchema } from "@/lib/schemas/discussions";
import { writeAuditLog } from "@/lib/services/audit";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const courseId = url.searchParams.get("courseId");
    const moduleId = url.searchParams.get("moduleId");
    const lessonId = url.searchParams.get("lessonId");

    if (!courseId) {
      throw new ApiError(400, "courseId query parameter is required");
    }

    const admin = getSupabaseAdminClient();
    let query = admin
      .from("discussion_threads")
      .select("id,course_id,module_id,lesson_id,title,status,created_by,created_at")
      .eq("course_id", courseId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (moduleId) {
      query = query.eq("module_id", moduleId);
    }

    if (lessonId) {
      query = query.eq("lesson_id", lessonId);
    }

    const { data: threads, error: threadError } = await query;
    if (threadError) {
      throw threadError;
    }

    const threadIds = (threads ?? []).map((thread) => String(thread.id));
    const postsCountByThread = new Map<string, number>();

    if (threadIds.length > 0) {
      const { data: postsRaw, error: postsError } = await admin
        .from("discussion_posts")
        .select("thread_id")
        .in("thread_id", threadIds);

      if (postsError) {
        throw postsError;
      }

      (postsRaw ?? []).forEach((post) => {
        const threadId = String(post.thread_id);
        postsCountByThread.set(threadId, (postsCountByThread.get(threadId) ?? 0) + 1);
      });
    }

    return ok({
      items: (threads ?? []).map((thread) => ({
        ...thread,
        posts_count: postsCountByThread.get(String(thread.id)) ?? 0,
      })),
    });
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthContext();
    requireRole(auth.profile.role, ["student", "trainer", "admin"]);

    const payload = await parseJson(request, createThreadSchema);
    const admin = getSupabaseAdminClient();

    const { data: thread, error: threadError } = await admin
      .from("discussion_threads")
      .insert({
        course_id: payload.courseId,
        module_id: payload.moduleId ?? null,
        lesson_id: payload.lessonId ?? null,
        created_by: auth.userId,
        title: payload.title,
        status: "open",
      })
      .select("id,title,status,created_at")
      .single();

    if (threadError || !thread) {
      throw threadError;
    }

    await admin.from("discussion_posts").insert({
      thread_id: thread.id,
      author_id: auth.userId,
      body: payload.body,
      is_answer: false,
    });

    await writeAuditLog({
      actorId: auth.userId,
      action: "discussion_thread_created",
      entityType: "discussion_thread",
      entityId: thread.id,
      context: {
        courseId: payload.courseId,
      },
    });

    return created(thread);
  } catch (error) {
    return fail(error);
  }
}
