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
    const token = id;
    const admin = getSupabaseAdminClient();

    const { data: certificate, error } = await admin
      .from("certificates")
      .select("id,certificate_no,state,issued_at,expires_at,user_id,course_id,verification_token")
      .eq("verification_token", token)
      .single();

    if (error || !certificate) {
      throw new ApiError(404, "Certificate not found");
    }

    return ok({
      valid: certificate.state === "active",
      certificate,
    });
  } catch (error) {
    return fail(error);
  }
}
