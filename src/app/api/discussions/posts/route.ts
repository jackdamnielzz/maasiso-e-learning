import { ApiError } from "@/lib/api/errors";
import { parseJson } from "@/lib/api/json";
import { created, fail, ok } from "@/lib/api/response";
import { getAuthContext, requireRole } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { createPostSchema } from "@/lib/schemas/discussions";
import { writeAuditLog } from "@/lib/services/audit";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const threadId = url.searchParams.get("threadId");
    if (!threadId) {
      throw new ApiError(400, "threadId query parameter is required");
    }

    const admin = getSupabaseAdminClient();
    const { data: posts, error } = await admin
      .from("discussion_posts")
      .select("id,thread_id,author_id,body,is_answer,created_at")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true });

    if (error) {
      throw error;
    }

    return ok({ items: posts ?? [] });
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthContext();
    requireRole(auth.profile.role, ["student", "trainer", "admin"]);

    const payload = await parseJson(request, createPostSchema);
    const admin = getSupabaseAdminClient();

    const { data: thread, error: threadError } = await admin
      .from("discussion_threads")
      .select("id,created_by")
      .eq("id", payload.threadId)
      .single();

    if (threadError || !thread) {
      throw new ApiError(404, "Thread not found");
    }

    const canMarkAsAnswer = auth.profile.role === "admin" || auth.profile.role === "trainer";
    const isAnswer = Boolean(payload.isAnswer && canMarkAsAnswer);

    const { data: post, error: postError } = await admin
      .from("discussion_posts")
      .insert({
        thread_id: payload.threadId,
        author_id: auth.userId,
        body: payload.body,
        is_answer: isAnswer,
      })
      .select("id,thread_id,is_answer,created_at")
      .single();

    if (postError || !post) {
      throw postError;
    }

    await admin.from("notifications").insert({
      user_id: thread.created_by,
      type: "discussion_reply",
      title: "Nieuw antwoord op je vraag",
      body: "Er is een nieuw bericht geplaatst in een discussie die je gestart bent.",
      payload: {
        threadId: payload.threadId,
        postId: post.id,
      },
    });

    await writeAuditLog({
      actorId: auth.userId,
      action: isAnswer ? "discussion_answer_marked" : "discussion_post_created",
      entityType: "discussion_post",
      entityId: post.id,
      context: {
        threadId: payload.threadId,
      },
    });

    return created(post);
  } catch (error) {
    return fail(error);
  }
}
