import { randomUUID } from "node:crypto";
import { ApiError } from "@/lib/api/errors";
import { parseJson } from "@/lib/api/json";
import { created, fail } from "@/lib/api/response";
import { getAuthContext, requireRole, requireTwoFactor } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { createPaymentSchema } from "@/lib/schemas/payments";
import { writeAuditLog } from "@/lib/services/audit";
import { createCoursePayment } from "@/lib/services/payments";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const auth = await getAuthContext();
    requireRole(auth.profile.role, ["student", "trainer", "admin"]);
    requireTwoFactor(auth.profile.role, auth.profile.two_factor_enabled);

    const payload = await parseJson(request, createPaymentSchema);
    const admin = getSupabaseAdminClient();

    const { data: course, error: courseError } = await admin
      .from("courses")
      .select("id,title,price_cents,status")
      .eq("id", payload.courseId)
      .single();

    if (courseError || !course) {
      throw new ApiError(404, "Course not found");
    }

    if (course.status !== "published") {
      throw new ApiError(400, "Course is not available for purchase");
    }

    let amountCents = course.price_cents;

    if (payload.couponCode) {
      const { data: coupon } = await admin
        .from("coupons")
        .select("id,discount_type,discount_value,starts_at,ends_at,max_redemptions,redemption_count")
        .eq("code", payload.couponCode)
        .maybeSingle();

      if (coupon) {
        const now = new Date();
        const startsAt = coupon.starts_at ? new Date(coupon.starts_at) : null;
        const endsAt = coupon.ends_at ? new Date(coupon.ends_at) : null;
        const isActiveWindow = (!startsAt || startsAt <= now) && (!endsAt || endsAt >= now);
        const hasCapacity =
          coupon.max_redemptions === null || coupon.redemption_count < coupon.max_redemptions;

        if (isActiveWindow && hasCapacity) {
          if (coupon.discount_type === "percentage") {
            amountCents = Math.max(0, Math.round(amountCents * (1 - coupon.discount_value / 100)));
          }

          if (coupon.discount_type === "fixed") {
            amountCents = Math.max(0, amountCents - coupon.discount_value);
          }
        }
      }
    }

    const purchaseReference = randomUUID();

    const payment = await createCoursePayment({
      amountCents,
      description: `MaasISO training: ${course.title}`,
      redirectPath: `/dashboard?purchase=${purchaseReference}`,
      metadata: {
        purchaseReference,
        userId: auth.userId,
        courseId: payload.courseId,
      },
    });

    const { data: purchase, error: purchaseError } = await admin
      .from("purchases")
      .insert({
        reference: purchaseReference,
        user_id: auth.userId,
        course_id: payload.courseId,
        amount_cents: amountCents,
        status: "open",
        mollie_payment_id: payment.providerPaymentId,
      })
      .select("id,reference,mollie_payment_id,status")
      .single();

    if (purchaseError || !purchase) {
      throw new ApiError(500, "Failed to create purchase record", purchaseError);
    }

    await writeAuditLog({
      actorId: auth.userId,
      action: "purchase_created",
      entityType: "purchase",
      entityId: purchase.id,
      context: {
        courseId: payload.courseId,
        amountCents,
      },
    });

    return created({
      purchase,
      checkoutUrl: payment.checkoutUrl,
      providerStatus: payment.status,
    });
  } catch (error) {
    return fail(error);
  }
}
