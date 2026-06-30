import type { ReactNode } from "react";

export const metadata = { title: "Parent Portal — EduFee Pro" };

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <header className="border-b bg-white/80 backdrop-blur dark:bg-gray-900/80">
        <div className="mx-auto max-w-2xl px-4 py-3 flex items-center gap-2">
          <span className="text-blue-700 font-bold text-lg">EduFee</span>
          <span className="text-gray-400 text-sm">/ Parent Portal</span>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-8">{children}</main>
    </div>
  );
}
