import { ApiError } from "@/lib/api/errors";
import { fail, ok } from "@/lib/api/response";
import { getOptionalAuthContext } from "@/lib/auth/guards";
import { getCourseWorkspaceData } from "@/lib/services/learning";

interface Params {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(_: Request, { params }: Params) {
  try {
    const { id } = await params;
    const auth = await getOptionalAuthContext();

    const data = await getCourseWorkspaceData(id, auth);
    if (!data) {
      throw new ApiError(404, "Course not found");
    }

    return ok(data);
  } catch (error) {
    return fail(error);
  }
}
