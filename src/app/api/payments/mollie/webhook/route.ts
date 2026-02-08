import { ApiError } from "@/lib/api/errors";
import { fail, noContent } from "@/lib/api/response";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { env } from "@/lib/env";
import { writeAuditLog } from "@/lib/services/audit";
import { getMolliePayment } from "@/lib/services/payments";

export const runtime = "nodejs";

async function parseMollieWebhookBody(request: Request): Promise<string> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/x-www-form-urlencoded")) {
    const form = await request.formData();
    const id = form.get("id");
    if (typeof id !== "string") {
      throw new ApiError(400, "Missing payment id in webhook payload");
    }
    return id;
  }

  const text = await request.text();
  const params = new URLSearchParams(text);
  const id = params.get("id");
  if (!id) {
    throw new ApiError(400, "Missing payment id in webhook payload");
  }

  return id;
}

function mapPaymentStatus(status: string) {
  switch (status) {
    case "paid":
      return "paid";
    case "failed":
    case "canceled":
    case "expired":
      return "failed";
    case "refunded":
      return "refunded";
    default:
      return "open";
  }
}

export async function POST(request: Request) {
  try {
    const url = new URL(request.url);
    const secret = url.searchParams.get("secret");

    if (!env.MOLLIE_WEBHOOK_SECRET || secret !== env.MOLLIE_WEBHOOK_SECRET) {
      throw new ApiError(401, "Webhook secret mismatch");
    }

    const molliePaymentId = await parseMollieWebhookBody(request);
    const molliePayment = await getMolliePayment(molliePaymentId);
    const status = mapPaymentStatus(molliePayment.status);

    const admin = getSupabaseAdminClient();
    const { data: purchase, error: purchaseError } = await admin
      .from("purchases")
      .select("id,user_id,course_id,status")
      .eq("mollie_payment_id", molliePaymentId)
      .single();

    if (purchaseError || !purchase) {
      throw new ApiError(404, "Purchase record not found for webhook", purchaseError);
    }

    if (purchase.status !== status) {
      await admin
        .from("purchases")
        .update({ status, paid_at: status === "paid" ? new Date().toISOString() : null })
        .eq("id", purchase.id);
    }

    if (status === "paid") {
      await admin
        .from("enrollments")
        .upsert(
          {
            user_id: purchase.user_id,
            course_id: purchase.course_id,
            source: "purchase",
            status: "active",
            granted_at: new Date().toISOString(),
          },
          { onConflict: "user_id,course_id" },
        );
    }

    if (status === "refunded") {
      await admin
        .from("enrollments")
        .update({ status: "revoked" })
        .eq("user_id", purchase.user_id)
        .eq("course_id", purchase.course_id);
    }

    await writeAuditLog({
      actorId: purchase.user_id,
      action: "payment_webhook_processed",
      entityType: "purchase",
      entityId: purchase.id,
      context: {
        molliePaymentId,
        status,
      },
    });

    return noContent();
  } catch (error) {
    return fail(error);
  }
}
