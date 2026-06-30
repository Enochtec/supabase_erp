"use client";

import { SessionProvider } from "next-auth/react";

/** Session provider scoped to routes that need client auth (login + dashboard). */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider refetchInterval={0} refetchOnWindowFocus={false}>
      {children}
    </SessionProvider>
  );
}
