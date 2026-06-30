/**
 * Legacy callback path — kept for local dev and backward compatibility.
 * Production uses /daraja/mpesaCallback (configured via DARAJA_CALLBACK_URL).
 */
import { NextRequest, NextResponse } from "next/server";
import { handleMpesaCallback } from "@/lib/mpesa-callback-handler";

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

  return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
}
