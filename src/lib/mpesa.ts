const DARAJA_BASE_URL = process.env.DARAJA_BASE_URL || "https://sandbox.safaricom.co.ke";

let tokenCache: { token: string | null; expiresAt: number } = { token: null, expiresAt: 0 };

function getNairobiTimestamp(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const map = Object.fromEntries(
    parts.filter((p) => p.type !== "literal").map((p) => [p.type, p.value])
  );
  return `${map.year}${map.month}${map.day}${map.hour}${map.minute}${map.second}`;
}

function buildDarajaPassword(shortcode: string, passkey: string, timestamp: string) {
  return Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");
}

export function sanitizeMsisdn(phone: string): string {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) throw new Error("Invalid phone number");
  if (digits.startsWith("254")) return digits;
  if (digits.startsWith("0") && digits.length > 1) return `254${digits.slice(1)}`;
  return digits;
}

export async function getDarajaAccessToken(): Promise<string> {
  if (tokenCache.token && tokenCache.expiresAt > Date.now() + 60_000) {
    return tokenCache.token;
  }
  const key = process.env.DARAJA_CONSUMER_KEY;
  const secret = process.env.DARAJA_CONSUMER_SECRET;
  if (!key || !secret) throw new Error("Missing DARAJA_CONSUMER_KEY or DARAJA_CONSUMER_SECRET");

  const auth = Buffer.from(`${key}:${secret}`).toString("base64");
  const res = await fetch(`${DARAJA_BASE_URL}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${auth}` },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.errorMessage || data.error || `Daraja OAuth failed (${res.status})`);
  }
  tokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + Number(data.expires_in || 3599) * 1000,
  };
  return data.access_token;
}

export async function initiateStkPush(params: {
  amount: number;
  phone: string;
  accountReference: string;
  description: string;
  callbackUrl: string;
}) {
  const shortcode = process.env.DARAJA_SHORTCODE || "";
  const passkey = process.env.DARAJA_PASSKEY || "";
  if (!shortcode || !passkey) throw new Error("Missing DARAJA_SHORTCODE or DARAJA_PASSKEY");

  const timestamp = getNairobiTimestamp();
  const password = buildDarajaPassword(shortcode, passkey, timestamp);
  const token = await getDarajaAccessToken();
  const phone = sanitizeMsisdn(params.phone);

  const body = {
    BusinessShortCode: shortcode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: "CustomerPayBillOnline",
    Amount: Math.round(params.amount),
    PartyA: phone,
    PartyB: shortcode,
    PhoneNumber: phone,
    CallBackURL: params.callbackUrl,
    AccountReference: params.accountReference,
    TransactionDesc: params.description,
  };

  const res = await fetch(`${DARAJA_BASE_URL}/mpesa/stkpush/v1/processrequest`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok || data.ResponseCode !== "0") {
    throw new Error(
      data.errorMessage || data.ResponseDescription || data.CustomerMessage || `STK push failed (${res.status})`
    );
  }
  return { request: body, response: data };
}

export function isMpesaConfigured(): boolean {
  return Boolean(
    process.env.DARAJA_CONSUMER_KEY &&
      process.env.DARAJA_CONSUMER_SECRET &&
      process.env.DARAJA_SHORTCODE &&
      process.env.DARAJA_PASSKEY
  );
}
