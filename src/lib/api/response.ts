import { NextResponse } from "next/server";
import type { ApiMeta, ApiResponse } from "@/types/api";
import { mapErrorToApi } from "./errors";

export function makeRequestId(): string {
  return `req_${crypto.randomUUID().slice(0, 12)}`;
}

export function apiSuccess<T>(
  data: T,
  options?: {
    status?: number;
    meta?: Partial<Omit<ApiMeta, "apiVersion" | "requestId">>;
    headers?: HeadersInit;
  }
) {
  const body: ApiResponse<T> = {
    success: true,
    data,
    error: null,
    meta: {
      apiVersion: "v1",
      requestId: makeRequestId(),
      ...options?.meta,
    },
  };

  return NextResponse.json(body, {
    status: options?.status ?? 200,
    headers: options?.headers,
  });
}

export function apiError(err: unknown) {
  const mapped = mapErrorToApi(err);

  const body: ApiResponse<null> = {
    success: false,
    data: null,
    error: {
      code: mapped.code,
      message_bn: mapped.messageBn,
      message_en: mapped.messageEn,
      ...(mapped.details ? { details: mapped.details } : {}),
    },
    meta: {
      apiVersion: "v1",
      requestId: makeRequestId(),
    },
  };

  return NextResponse.json(body, { status: mapped.status });
}

export function parsePagination(searchParams: URLSearchParams) {
  const rawPage = Number(searchParams.get("page") ?? "1");
  const rawLimit = Number(searchParams.get("limit") ?? "20");

  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1
      ? Math.min(Math.floor(rawLimit), 50)
      : 20;
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  return { page, limit, from, to };
}
