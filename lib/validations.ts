import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export {
  INQUIRY_STATUSES,
  inquiryCreateSchema,
  inquiryStatusSchema,
  loginSchema,
  projectCreateSchema,
  projectUpdateSchema,
  registerSchema,
} from "./schemas";

/**
 * Parses a JSON request body and validates it against a Zod schema,
 * returning a 400 NextResponse on malformed JSON or validation failures.
 */
export async function parseAndValidate<T>(
  request: NextRequest,
  schema: z.ZodType<T>
): Promise<
  | { data: T; error?: never }
  | { data?: never; error: NextResponse }
> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return {
      error: NextResponse.json(
        { success: false, message: "Invalid JSON request body" },
        { status: 400 }
      ),
    };
  }

  const result = schema.safeParse(rawBody);
  if (!result.success) {
    const firstMessage =
      result.error.issues[0]?.message ?? "Validation failed";
    return {
      error: NextResponse.json(
        {
          success: false,
          message: firstMessage,
          errors: result.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 }
      ),
    };
  }

  return { data: result.data };
}

/** Checks whether a caught MongoDB error is a duplicate key error (E11000). */
export function isMongoDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}
