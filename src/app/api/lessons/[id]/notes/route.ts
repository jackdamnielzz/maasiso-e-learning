import { parseJson } from "@/lib/api/json";
import { created, fail, ok } from "@/lib/api/response";
import { getAuthContext, requireRole } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { upsertNoteSchema } from "@/lib/schemas/learning";
import { writeAuditLog } from "@/lib/services/audit";

interface Params {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(_: Request, { params }: Params) {
  try {
    const { id } = await params;
    const auth = await getAuthContext();
    requireRole(auth.profile.role, ["student", "trainer", "admin"]);

    const admin = getSupabaseAdminClient();

    const { data, error } = await admin
      .from("notes")
      .select("id,note_text,updated_at")
      .eq("lesson_id", id)
      .eq("user_id", auth.userId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return ok({
      note: data
        ? {
            id: data.id,
            noteText: data.note_text,
            updatedAt: data.updated_at,
          }
        : null,
    });
  } catch (error) {
    return fail(error);
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const auth = await getAuthContext();
    requireRole(auth.profile.role, ["student", "trainer", "admin"]);

    const payload = await parseJson(request, upsertNoteSchema);
    const admin = getSupabaseAdminClient();

    const { data, error } = await admin
      .from("notes")
      .upsert(
        {
          user_id: auth.userId,
          lesson_id: id,
          note_text: payload.noteText,
        },
        { onConflict: "user_id,lesson_id" },
      )
      .select("id,note_text,updated_at")
      .single();

    if (error || !data) {
      throw error;
    }

    await writeAuditLog({
      actorId: auth.userId,
      action: "lesson_note_upserted",
      entityType: "lesson",
      entityId: id,
    });

    return created({
      id: data.id,
      noteText: data.note_text,
      updatedAt: data.updated_at,
    });
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(_: Request, { params }: Params) {
  try {
    const { id } = await params;
    const auth = await getAuthContext();
    requireRole(auth.profile.role, ["student", "trainer", "admin"]);

    const admin = getSupabaseAdminClient();
    const { error } = await admin
      .from("notes")
      .delete()
      .eq("lesson_id", id)
      .eq("user_id", auth.userId);

    if (error) {
      throw error;
    }

    await writeAuditLog({
      actorId: auth.userId,
      action: "lesson_note_deleted",
      entityType: "lesson",
      entityId: id,
    });

    return ok({ deleted: true });
  } catch (error) {
    return fail(error);
  }
}
