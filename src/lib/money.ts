export function toNumber(value: string | number | null | undefined): number {
  if (value === null || value === undefined) return 0;
  return typeof value === "number" ? value : parseFloat(value) || 0;
}

export function formatKES(amount: string | number | null | undefined): string {
  return `KES ${toNumber(amount).toLocaleString("en-KE", { maximumFractionDigits: 0 })}`;
}

export function calcBalance(expected: number, paid: number, discount = 0, scholarship = 0) {
  const netExpected = Math.max(0, expected - discount - scholarship);
  const balance = Math.max(0, netExpected - paid);
  const overpaid = paid > netExpected ? paid - netExpected : 0;
  return { netExpected, balance, overpaid };
}
