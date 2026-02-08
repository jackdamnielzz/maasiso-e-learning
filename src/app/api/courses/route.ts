import { fail, ok } from "@/lib/api/response";
import { getOptionalAuthContext } from "@/lib/auth/guards";
import { getDashboardCoursesData } from "@/lib/services/learning";

export async function GET() {
  try {
    const auth = await getOptionalAuthContext();
    const data = await getDashboardCoursesData(auth);
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}
