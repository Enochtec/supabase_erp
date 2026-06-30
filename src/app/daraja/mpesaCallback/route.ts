/**
 * Safaricom Daraja STK-push callback endpoint.
 *
 * Configured in .env:  DARAJA_CALLBACK_URL=https://<your-domain>/daraja/mpesaCallback
 *
 * Daraja sends a POST with the STK result JSON.
 * We respond 200 immediately and process the payment in the background.
 *
 * Safaricom also does a preliminary GET to the URL when you register it on the
 * Daraja portal — we respond 200 to that as well.
 */
import { NextRequest, NextResponse } from "next/server";
import { handleMpesaCallback } from "@/lib/mpesa-callback-handler";

// Safaricom validation GET — respond 200 so the portal can register the URL
export function GET() {
  return NextResponse.json(
    { ResultCode: 0, ResultDesc: "Accepted" },
    { status: 200 }
  );
}

// Actual STK-push result callback from Daraja
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }

  const result = await handleMpesaCallback(body);

  if (!result.success) {
    return NextResponse.json(
      { ResultCode: 1, ResultDesc: result.error },
      { status: result.status }
    );
  }

  // Daraja expects { ResultCode: 0, ResultDesc: "Accepted" }
  return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
}
