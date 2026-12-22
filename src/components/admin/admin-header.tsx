"use client";

import { ChevronDown, ExternalLink, LogOut, Menu, Settings } from "lucide-react";
import Link from "next/link";
import { AdminModeToggle } from "@/components/admin/admin-mode-toggle";
import { AdminNotifications } from "@/components/admin/admin-notifications";
import { AdminSearch } from "@/components/admin/admin-search";
import { useAdminShell } from "@/components/admin/admin-shell";
import { AdminSidebarContent } from "@/components/admin/admin-sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { logout } from "@/lib/actions/admin-auth";
import type { Notifications } from "@/lib/admin/activity";

export type AdminHeaderUser = { name: string; email: string };

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function AdminHeader({ user, notifications }: { user: AdminHeaderUser; notifications: Notifications }) {
  const { collapsed, toggleCollapsed, mobileOpen, setMobileOpen } = useAdminShell();

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur sm:gap-4 sm:px-6 lg:px-8">
      <Button
        variant="outline"
        size="icon"
        onClick={toggleCollapsed}
        aria-label={collapsed ? "Déplier le menu" : "Replier le menu"}
        aria-expanded={!collapsed}
        className="hidden size-11 rounded-xl shadow-none lg:inline-flex"
      >
        <Menu className="size-5" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        onClick={() => setMobileOpen(true)}
        aria-label="Ouvrir le menu"
        className="size-11 rounded-xl shadow-none lg:hidden"
      >
        <Menu className="size-5" />
      </Button>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 gap-0 p-0">
          <SheetTitle className="sr-only">Menu de l&apos;administration</SheetTitle>
          <SheetDescription className="sr-only">Accès aux différents modules de l&apos;admin.</SheetDescription>
          <AdminSidebarContent onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="hidden min-w-0 flex-1 sm:block">
        <AdminSearch />
      </div>
      <div className="flex-1 sm:hidden" />

      <div className="flex items-center gap-2 sm:gap-3">
        <AdminModeToggle className="size-11 rounded-xl" />
        <AdminNotifications {...notifications} />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              aria-label="Mon compte"
              className="h-11 gap-2.5 rounded-xl px-1.5 shadow-none sm:pr-3"
            >
              <Avatar className="size-8 rounded-lg">
                <AvatarFallback className="rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
                  {initials(user.name)}
                </AvatarFallback>
              </Avatar>
              <span className="hidden font-semibold md:inline">{user.name}</span>
              <ChevronDown aria-hidden="true" className="hidden text-muted-foreground sm:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60 rounded-xl">
            <DropdownMenuLabel className="flex flex-col">
              <span className="font-semibold">{user.name}</span>
              <span className="truncate text-xs font-normal text-muted-foreground">{user.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/admin/parametres">
                <Settings /> Paramètres
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/" target="_blank" rel="noopener">
                <ExternalLink /> Voir le site
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => void logout()}>
              <LogOut /> Se déconnecter
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
