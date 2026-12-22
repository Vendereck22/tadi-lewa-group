"use client";

import { createContext, use, useState, type ReactNode } from "react";
import { AdminHeader, type AdminHeaderUser } from "@/components/admin/admin-header";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import type { Notifications } from "@/lib/admin/activity";
import { cn } from "@/lib/utils";

type ShellState = {
  collapsed: boolean;
  toggleCollapsed: () => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
};

const ShellContext = createContext<ShellState | null>(null);

export function useAdminShell() {
  const state = use(ShellContext);
  if (!state) throw new Error("useAdminShell doit être utilisé dans <AdminShell>");
  return state;
}

type Props = { children: ReactNode; user: AdminHeaderUser; notifications: Notifications };

export function AdminShell({ children, user, notifications }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <ShellContext
      value={{ collapsed, toggleCollapsed: () => setCollapsed((value) => !value), mobileOpen, setMobileOpen }}
    >
      <div
        className={cn(
          "min-h-svh bg-muted lg:grid lg:transition-[grid-template-columns] lg:duration-200",
          collapsed ? "lg:grid-cols-[5.5rem_1fr]" : "lg:grid-cols-[17rem_1fr]",
        )}
      >
        <AdminSidebar />
        <div className="flex min-w-0 flex-col">
          <AdminHeader user={user} notifications={notifications} />
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">{children}</main>
        </div>
      </div>
    </ShellContext>
  );
}
