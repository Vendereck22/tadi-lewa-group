"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdminShell } from "@/components/admin/admin-shell";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { adminNav, isActiveAdminPath } from "@/lib/admin/navigation";
import { cn } from "@/lib/utils";

function AdminBrand({ compact }: { compact?: boolean }) {
  return (
    <Link href="/admin" aria-label="Tableau de bord" className="flex min-w-0 items-center gap-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary">
        <Image src="/logo/logo-symbole.png" alt="" width={540} height={512} className="h-6 w-auto" />
      </span>
      {!compact && (
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate font-heading text-base font-extrabold tracking-tight">TADI LEWA</span>
          <span className="truncate text-xs text-muted-foreground">Administration</span>
        </span>
      )}
    </Link>
  );
}

// `compact` : icônes seules (menu replié), libellé en infobulle.
// `onNavigate` : ferme le panneau mobile après un clic.
export function AdminNavLinks({ compact, onNavigate }: { compact?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Menu de l'administration" className="flex flex-col gap-5">
      {adminNav.map((group, index) => (
        <div key={group.label ?? index} className="flex flex-col gap-1">
          {group.label &&
            (compact ? (
              <span aria-hidden="true" className="mx-auto mb-1 h-px w-8 bg-border" />
            ) : (
              <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {group.label}
              </p>
            ))}
          {group.items.map((item) => {
            const active = isActiveAdminPath(pathname, item.href);
            const Icon = item.icon;
            const link = (
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                aria-label={compact ? item.label : undefined}
                className={cn(
                  "group/nav flex min-h-12 items-center gap-3 rounded-xl px-2 text-[15px] font-semibold transition-colors",
                  compact && "justify-center",
                  active ? "bg-secondary text-foreground" : "text-foreground/80 hover:bg-secondary/60 hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg text-brand transition-colors",
                    active ? "bg-background shadow-xs dark:bg-brand/20" : "bg-secondary group-hover/nav:bg-background",
                  )}
                >
                  <Icon aria-hidden="true" className="size-[18px]" />
                </span>
                {!compact && <span className="truncate">{item.label}</span>}
              </Link>
            );

            return compact ? (
              <Tooltip key={item.href}>
                <TooltipTrigger asChild>{link}</TooltipTrigger>
                <TooltipContent side="right">{item.label}</TooltipContent>
              </Tooltip>
            ) : (
              <div key={item.href}>{link}</div>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export function AdminSidebarContent({ compact, onNavigate }: { compact?: boolean; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-background">
      <div className={cn("flex h-20 shrink-0 items-center border-b", compact ? "justify-center px-3" : "px-5")}>
        <AdminBrand compact={compact} />
      </div>
      <div className={cn("flex-1 overflow-y-auto py-5", compact ? "px-3" : "px-4")}>
        <AdminNavLinks compact={compact} onNavigate={onNavigate} />
      </div>
    </div>
  );
}

export function AdminSidebar() {
  const { collapsed } = useAdminShell();
  return (
    <aside className="sticky top-0 hidden h-svh overflow-hidden border-r lg:block">
      <AdminSidebarContent compact={collapsed} />
    </aside>
  );
}
