import createMollieClient from "@mollie/api-client";
import { ApiError } from "@/lib/api/errors";
import { env, requireEnv } from "@/lib/env";

function getMollieClient() {
  return createMollieClient({ apiKey: requireEnv("MOLLIE_API_KEY") });
}

export async function createCoursePayment(input: {
  amountCents: number;
  description: string;
  redirectPath: string;
  metadata: Record<string, string>;
}) {
  if (input.amountCents <= 0) {
    throw new ApiError(400, "Amount must be greater than 0");
  }

  const mollie = getMollieClient();

  const payment = await mollie.payments.create({
    amount: {
      currency: "EUR",
      value: (input.amountCents / 100).toFixed(2),
    },
    description: input.description,
    redirectUrl: `${env.APP_BASE_URL}${input.redirectPath}`,
    webhookUrl: `${env.APP_BASE_URL}/api/payments/mollie/webhook?secret=${env.MOLLIE_WEBHOOK_SECRET}`,
    metadata: input.metadata,
  });

  const checkoutUrl = payment._links?.checkout?.href ?? null;
  if (!checkoutUrl) {
    throw new ApiError(502, "Payment provider did not return checkout URL");
  }

  return {
    providerPaymentId: payment.id,
    checkoutUrl,
    status: payment.status,
  };
}

export async function getMolliePayment(paymentId: string) {
  const mollie = getMollieClient();
  return mollie.payments.get(paymentId);
}
