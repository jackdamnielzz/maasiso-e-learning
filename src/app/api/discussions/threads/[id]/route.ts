import { ApiError } from "@/lib/api/errors";
import { fail, ok } from "@/lib/api/response";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";

interface Params {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(_: Request, { params }: Params) {
  try {
    const { id } = await params;
    const admin = getSupabaseAdminClient();

    const { data: thread, error: threadError } = await admin
      .from("discussion_threads")
      .select("id,course_id,module_id,lesson_id,title,status,created_by,created_at")
      .eq("id", id)
      .single();

    if (threadError || !thread) {
      throw new ApiError(404, "Thread not found");
    }

    const { data: posts, error: postsError } = await admin
      .from("discussion_posts")
      .select("id,thread_id,author_id,body,is_answer,created_at")
      .eq("thread_id", id)
      .order("created_at", { ascending: true });

    if (postsError) {
      throw postsError;
    }

    return ok({
      thread,
      posts: posts ?? [],
    });
  } catch (error) {
    return fail(error);
  }
}
