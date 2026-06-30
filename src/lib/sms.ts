const isSandbox = process.env.AT_USERNAME === "sandbox";

const AT_BASE_URL = isSandbox
  ? "https://api.sandbox.africastalking.com"
  : "https://api.africastalking.com";

export function isSmsConfigured(): boolean {
  return Boolean(process.env.AT_USERNAME && process.env.AT_API_KEY);
}

export async function sendSMS(phone: string, message: string) {
  const username = process.env.AT_USERNAME;
  const apiKey = process.env.AT_API_KEY;
  const senderId = process.env.AT_SENDER_ID;

  if (!username || !apiKey) {
    return { status: "Skipped", messageId: null as string | null, cost: null as string | null };
  }

  const to = phone.startsWith("+") ? phone : `+${phone}`;

  const bodyParams: Record<string, string> = { username, to, message };

  // Sandbox does not require a registered sender ID — omit it to avoid rejection
  if (senderId && !isSandbox) {
    bodyParams.from = senderId;
  }

  let data: Record<string, unknown>;
  try {
    const res = await fetch(`${AT_BASE_URL}/version1/messaging`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
        apiKey,
      },
      body: new URLSearchParams(bodyParams).toString(),
    });

    data = await res.json();

    if (!res.ok) {
      console.error("[SMS] Africa's Talking error:", data);
      return { status: "Failed", messageId: null, cost: null };
    }
  } catch (err) {
    console.error("[SMS] Network error:", err);
    return { status: "Failed", messageId: null, cost: null };
  }

  const recipients = (data as { SMSMessageData?: { Recipients?: { status: string; messageId: string; cost: string }[] } })
    .SMSMessageData?.Recipients;
  const recipient = recipients?.[0];

  return {
    status: recipient?.status ?? "Sent",
    messageId: recipient?.messageId ?? null,
    cost: recipient?.cost ?? null,
  };
}

export function buildPaymentReceiptMessage(params: {
  guardianName?: string | null;
  amount: number;
  studentName: string;
  admissionNo: string;
  balance: number;
}) {
  const greeting = params.guardianName ? `Dear ${params.guardianName}` : "Dear Parent";
  if (params.balance === 0) {
    return `${greeting}, your payment of KES ${params.amount.toLocaleString()} for ${params.studentName} (Adm: ${params.admissionNo.toUpperCase()}) has been confirmed. Fees fully paid. Thank you. - School Finance Office`;
  }
  return `${greeting}, your payment of KES ${params.amount.toLocaleString()} for ${params.studentName} (Adm: ${params.admissionNo.toUpperCase()}) has been confirmed. Balance remaining: KES ${params.balance.toLocaleString()}. Thank you. - School Finance Office`;
}
