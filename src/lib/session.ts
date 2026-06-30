import { cache } from "react";
import { auth } from "@/auth";
import { hasPermission } from "@/lib/permissions";

/** Deduplicated per-request session — one auth() call per render pass. */
export const getSession = cache(async () => auth());

export async function requireSession() {
  const session = await getSession();
  if (!session?.user) throw new Error("Unauthorized");
  return session;
}

export async function requirePermission(permission: string) {
  const session = await requireSession();
  if (!hasPermission(session.user.permissions, permission)) {
    throw new Error("Forbidden");
  }
  return session;
}
