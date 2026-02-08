import { z } from "zod";
import { ApiError } from "@/lib/api/errors";

export async function parseJson<T>(
  request: Request,
  schema: z.ZodSchema<T>,
): Promise<T> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    throw new ApiError(400, "Request body must be valid JSON");
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(400, "Invalid request payload", parsed.error.flatten());
  }

  return parsed.data;
}
