import "server-only";

/**
 * bKash Tokenized Checkout API adapter (server-only).
 * Activated strictly when all merchant environment variables are configured.
 * Never fabricates or simulates completed payments when credentials are absent.
 */

interface BkashTokenResponse {
  id_token?: string;
  statusCode?: string;
  statusMessage?: string;
}

export interface BkashCreatePaymentResult {
  paymentID: string;
  bkashURL: string;
  transactionStatus?: string;
}

export interface BkashExecutePaymentResult {
  paymentID: string;
  trxID?: string;
  amount?: string;
  currency?: string;
  transactionStatus?: string;
  customerMsisdn?: string;
  merchantInvoiceNumber?: string;
  paymentExecuteTime?: string;
  statusCode?: string;
  statusMessage?: string;
}

export function isBkashConfigured(): boolean {
  return Boolean(
    process.env.BKASH_BASE_URL &&
      process.env.BKASH_APP_KEY &&
      process.env.BKASH_APP_SECRET &&
      process.env.BKASH_USERNAME &&
      process.env.BKASH_PASSWORD
  );
}

function getBkashConfig() {
  const baseUrl = (process.env.BKASH_BASE_URL ?? "").replace(/\/+$/, "");
  const appKey = process.env.BKASH_APP_KEY ?? "";
  const appSecret = process.env.BKASH_APP_SECRET ?? "";
  const username = process.env.BKASH_USERNAME ?? "";
  const password = process.env.BKASH_PASSWORD ?? "";

  if (!baseUrl || !appKey || !appSecret || !username || !password) {
    throw new Error("bKash merchant credentials are not configured.");
  }

  return { baseUrl, appKey, appSecret, username, password };
}

async function grantBkashToken(): Promise<string> {
  const { baseUrl, appKey, appSecret, username, password } = getBkashConfig();
  const res = await fetch(`${baseUrl}/tokenized/checkout/token/grant`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      username,
      password,
    },
    body: JSON.stringify({
      app_key: appKey,
      app_secret: appSecret,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`bKash token grant failed (${res.status})`);
  }

  const data = (await res.json()) as BkashTokenResponse;
  if (!data.id_token) {
    throw new Error(data.statusMessage ?? "bKash token missing from response.");
  }
  return data.id_token;
}

export async function createBkashPayment(params: {
  amountBdt: number;
  merchantInvoiceNumber: string;
  callbackUrl: string;
  payerReference: string;
}): Promise<BkashCreatePaymentResult> {
  const { baseUrl, appKey } = getBkashConfig();
  const idToken = await grantBkashToken();

  const res = await fetch(`${baseUrl}/tokenized/checkout/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: idToken,
      "X-APP-Key": appKey,
    },
    body: JSON.stringify({
      mode: "0011",
      payerReference: params.payerReference,
      callbackURL: params.callbackUrl,
      amount: params.amountBdt.toFixed(2),
      currency: "BDT",
      intent: "sale",
      merchantInvoiceNumber: params.merchantInvoiceNumber,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`bKash create payment failed (${res.status})`);
  }

  const data = (await res.json()) as {
    paymentID?: string;
    bkashURL?: string;
    transactionStatus?: string;
    statusMessage?: string;
  };

  if (!data.paymentID || !data.bkashURL) {
    throw new Error(data.statusMessage ?? "Invalid bKash create payment response.");
  }

  return {
    paymentID: data.paymentID,
    bkashURL: data.bkashURL,
    transactionStatus: data.transactionStatus,
  };
}

export async function executeBkashPayment(
  paymentID: string
): Promise<BkashExecutePaymentResult> {
  const { baseUrl, appKey } = getBkashConfig();
  const idToken = await grantBkashToken();

  const res = await fetch(`${baseUrl}/tokenized/checkout/execute`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: idToken,
      "X-APP-Key": appKey,
    },
    body: JSON.stringify({ paymentID }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`bKash execute payment failed (${res.status})`);
  }

  return (await res.json()) as BkashExecutePaymentResult;
}
