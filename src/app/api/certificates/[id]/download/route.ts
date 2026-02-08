import { ApiError } from "@/lib/api/errors";
import { fail } from "@/lib/api/response";
import { getAuthContext, requireRole } from "@/lib/auth/guards";
import { getSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { env } from "@/lib/env";
import { renderCertificatePdf } from "@/lib/services/certificates";

interface Params {
  params: Promise<{
    id: string;
  }>;
}

export const runtime = "nodejs";

export async function GET(_: Request, { params }: Params) {
  try {
    const { id } = await params;
    const auth = await getAuthContext();
    requireRole(auth.profile.role, ["student", "trainer", "admin"]);

    const admin = getSupabaseAdminClient();

    const { data: certificate, error } = await admin
      .from("certificates")
      .select("id,certificate_no,issued_at,user_id,verification_token,courses(title),profiles(full_name)")
      .eq("id", id)
      .single();

    if (error || !certificate) {
      throw new ApiError(404, "Certificate not found");
    }

    const ownerId = certificate.user_id as string;
    if (auth.userId !== ownerId && auth.profile.role === "student") {
      throw new ApiError(403, "Certificate access denied");
    }

    const courseTitle =
      typeof certificate.courses === "object" && certificate.courses && "title" in certificate.courses
        ? String(certificate.courses.title)
        : "Onbekende training";

    const studentName =
      typeof certificate.profiles === "object" &&
      certificate.profiles &&
      "full_name" in certificate.profiles &&
      certificate.profiles.full_name
        ? String(certificate.profiles.full_name)
        : "Cursist";

    const buffer = await renderCertificatePdf({
      certificateNo: String(certificate.certificate_no),
      studentName,
      courseTitle,
      issuedAt: String(certificate.issued_at),
      verificationUrl: `${env.APP_BASE_URL}/api/certificates/${certificate.verification_token}`,
    });

    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="certificate-${certificate.certificate_no}.pdf"`,
      },
    });
  } catch (error) {
    return fail(error);
  }
}
