import { ZodError } from "zod";

export class ApiHttpError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly messageBn: string;
  public readonly messageEn: string;
  public readonly details?: unknown;

  constructor(
    status: number,
    code: string,
    messageBn: string,
    messageEn: string,
    details?: unknown
  ) {
    super(messageEn);
    this.status = status;
    this.code = code;
    this.messageBn = messageBn;
    this.messageEn = messageEn;
    this.details = details;
  }
}

export function mapErrorToApi(err: unknown): ApiHttpError {
  if (err instanceof ApiHttpError) return err;

  if (err instanceof ZodError) {
    return new ApiHttpError(
      400,
      "VALIDATION_ERROR",
      "অনুগ্রহ করে সব প্রয়োজনীয় ঘর সঠিকভাবে পূরণ করুন।",
      "Invalid request payload.",
      err.flatten().fieldErrors
    );
  }

  return new ApiHttpError(
    500,
    "INTERNAL_ERROR",
    "দুঃখিত, এই মুহূর্তে কাজটি সম্পন্ন করা যায়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।",
    "An unexpected server error occurred."
  );
}
