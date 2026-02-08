import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";

export async function writeAuditLog(args: {
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  context?: Record<string, unknown>;
}) {
  const admin = getSupabaseAdminClient();

  await admin.from("audit_logs").insert({
    actor_id: args.actorId,
    action: args.action,
    entity_type: args.entityType,
    entity_id: args.entityId,
    context: args.context ?? {},
  });
}
