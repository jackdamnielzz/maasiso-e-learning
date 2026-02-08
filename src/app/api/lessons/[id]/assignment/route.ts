import { ApiError } from "@/lib/api/errors";
import { parseJson } from "@/lib/api/json";
import { created, fail, ok } from "@/lib/api/response";
import { getAuthContext, requireRole } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { upsertLessonAssignmentSchema } from "@/lib/schemas/learning";
import { writeAuditLog } from "@/lib/services/audit";

interface Params {
  params: Promise<{
    id: string;
  }>;
}

type AssignmentStatus = "draft" | "submitted" | "needs_changes" | "reviewed";

function normalizeOptional(value: string | undefined) {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeStatus(value: unknown): AssignmentStatus {
  if (value === "submitted" || value === "needs_changes" || value === "reviewed") {
    return value;
  }

  return "draft";
}

function isMissingRelationError(error: unknown) {
  if (!error || typeof error !== "object") {
    return false;
  }

  return (error as { code?: unknown }).code === "42P01";
}

function mapAssignmentRow(
  row: {
    id: string;
    status: string;
    submission_text: string;
    submission_link: string | null;
    comment_text: string | null;
    feedback_text: string | null;
    submitted_at: string | null;
    reviewed_at: string | null;
    updated_at: string;
  } | null,
) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    status: normalizeStatus(row.status),
    submissionText: row.submission_text,
    submissionLink: row.submission_link,
    commentText: row.comment_text,
    feedbackText: row.feedback_text,
    submittedAt: row.submitted_at,
    reviewedAt: row.reviewed_at,
    updatedAt: row.updated_at,
  };
}

export async function GET(_: Request, { params }: Params) {
  try {
    const { id } = await params;
    const auth = await getAuthContext();
    requireRole(auth.profile.role, ["student", "trainer", "admin"]);

    const admin = getSupabaseAdminClient();

    const { data, error } = await admin
      .from("lesson_assignments")
      .select(
        "id,status,submission_text,submission_link,comment_text,feedback_text,submitted_at,reviewed_at,updated_at",
      )
      .eq("lesson_id", id)
      .eq("user_id", auth.userId)
      .maybeSingle();

    if (isMissingRelationError(error)) {
      return ok({ assignment: null });
    }

    if (error) {
      throw error;
    }

    return ok({
      assignment: mapAssignmentRow(data),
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

    const payload = await parseJson(request, upsertLessonAssignmentSchema);
    const admin = getSupabaseAdminClient();

    const status = payload.status;
    if (status !== "draft" && status !== "submitted") {
      throw new ApiError(400, "Invalid assignment status");
    }

    const nowIso = new Date().toISOString();

    const { data, error } = await admin
      .from("lesson_assignments")
      .upsert(
        {
          user_id: auth.userId,
          lesson_id: id,
          submission_text: payload.submissionText,
          submission_link: normalizeOptional(payload.submissionLink),
          comment_text: normalizeOptional(payload.commentText),
          status,
          submitted_at: status === "submitted" ? nowIso : null,
        },
        { onConflict: "user_id,lesson_id" },
      )
      .select(
        "id,status,submission_text,submission_link,comment_text,feedback_text,submitted_at,reviewed_at,updated_at",
      )
      .single();

    if (isMissingRelationError(error)) {
      throw new ApiError(
        503,
        "Inleverfunctionaliteit is nog niet geactiveerd. Voer eerst de nieuwste database migraties uit.",
      );
    }

    if (error || !data) {
      throw error;
    }

    await writeAuditLog({
      actorId: auth.userId,
      action: status === "submitted" ? "lesson_assignment_submitted" : "lesson_assignment_draft_saved",
      entityType: "lesson",
      entityId: id,
      context: {
        status,
      },
    });

    return created({
      assignment: mapAssignmentRow(data),
    });
  } catch (error) {
    return fail(error);
  }
}
