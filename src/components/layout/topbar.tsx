"use client";

import { Bell, LogOut, Search, User } from "lucide-react";
import { signOut } from "next-auth/react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TopBarProps {
  sidebarCollapsed: boolean;
  userName?: string;
  userRole?: string;
}

export function TopBar({ sidebarCollapsed, userName, userRole }: TopBarProps) {
  return (
    <header
      className={cn(
        "fixed right-0 top-0 z-30 flex h-16 items-center justify-between bg-card/80 px-4 backdrop-blur-md transition-all duration-300 sm:px-6",
        sidebarCollapsed ? "left-[72px]" : "left-64"
      )}
    >
      <div className="hidden max-w-md flex-1 sm:block">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            placeholder="Search students, admission no..."
            className="h-10 w-full rounded-lg border border-input bg-background pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <ThemeToggle />
        <button className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg bg-card text-muted-foreground hover:bg-muted">
          <Bell className="h-4 w-4" />
        </button>

        <div className="hidden items-center gap-2 rounded-lg bg-card px-3 py-1.5 sm:flex">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
            <User className="h-4 w-4" />
          </div>
          <div className="text-left">
            <p className="text-sm font-medium leading-none">{userName ?? "User"}</p>
            <p className="text-xs text-muted-foreground">{userRole ?? "Staff"}</p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => signOut({ callbackUrl: "/login" })}
          title="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
