"use client";

import * as React from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/topbar";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: React.ReactNode;
  permissions: string[];
  userName?: string;
  userRole?: string;
  schoolName?: string;
}

export function AppShell({
  children,
  permissions,
  userName,
  userRole,
  schoolName,
}: AppShellProps) {
  const [collapsed, setCollapsed] = React.useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        permissions={permissions}
        schoolName={schoolName}
      />
      <TopBar
        sidebarCollapsed={collapsed}
        userName={userName}
        userRole={userRole}
      />
      <main
        className={cn(
          "min-h-screen pt-16 transition-all duration-300",
          collapsed ? "pl-[72px]" : "pl-64"
        )}
      >
        <div className="animate-fade-in p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
