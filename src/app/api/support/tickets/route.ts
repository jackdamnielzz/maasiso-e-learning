import { parseJson } from "@/lib/api/json";
import { created, fail } from "@/lib/api/response";
import { getAuthContext, requireRole } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { createSupportTicketSchema } from "@/lib/schemas/support";
import { writeAuditLog } from "@/lib/services/audit";

export async function POST(request: Request) {
  try {
    const auth = await getAuthContext();
    requireRole(auth.profile.role, ["student", "trainer", "admin"]);

    const payload = await parseJson(request, createSupportTicketSchema);
    const admin = getSupabaseAdminClient();

    const { data: ticket, error: ticketError } = await admin
      .from("support_tickets")
      .insert({
        user_id: auth.userId,
        course_id: payload.courseId ?? null,
        subject: payload.subject,
        priority: payload.priority,
        status: "open",
      })
      .select("id,subject,priority,status,created_at")
      .single();

    if (ticketError || !ticket) {
      throw ticketError;
    }

    await admin.from("support_messages").insert({
      ticket_id: ticket.id,
      author_id: auth.userId,
      body: payload.message,
    });

    await writeAuditLog({
      actorId: auth.userId,
      action: "support_ticket_created",
      entityType: "support_ticket",
      entityId: ticket.id,
      context: {
        courseId: payload.courseId ?? null,
      },
    });

    return created(ticket);
  } catch (error) {
    return fail(error);
  }
}
