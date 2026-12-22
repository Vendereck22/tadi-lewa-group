"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { activityKinds } from "@/components/admin/admin-activity";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatRelative, plural, type Notifications } from "@/lib/admin/activity";

const REFRESH_DELAY = 30_000;

export function AdminNotifications({ total, items }: Notifications) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  // De retour sur l'onglet : on relit les demandes, sans interroger la base en continu.
  useEffect(() => {
    let last = Date.now();
    function onVisible() {
      if (document.visibilityState !== "visible" || Date.now() - last < REFRESH_DELAY) return;
      last = Date.now();
      router.refresh();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [router]);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) router.refresh();
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label={total ? `Notifications : ${plural(total, "nouvelle")} ${total > 1 ? "demandes" : "demande"}` : "Notifications"}
          className="relative size-11 rounded-xl shadow-none"
        >
          <Bell className="size-5" />
          {total > 0 && (
            <span
              aria-hidden="true"
              className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-bold text-white tabular-nums ring-2 ring-background"
            >
              {total > 99 ? "99+" : total}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" collisionPadding={16} className="w-[min(22rem,calc(100vw-2rem))] rounded-xl p-0">
        <div className="px-4 pt-4 pb-2">
          <p className="font-heading font-bold">Nouvelles demandes</p>
          {total > items.length && (
            <p className="text-xs text-muted-foreground">
              Les {items.length} plus récentes sur {total}
            </p>
          )}
        </div>
        {items.length === 0 ? (
          <p className="px-4 pb-5 text-sm text-muted-foreground">Tout est à jour : aucune nouvelle demande.</p>
        ) : (
          <ul className="max-h-96 overflow-y-auto p-2 pt-0">
            {items.map((item) => {
              const Icon = activityKinds[item.kind].icon;
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-muted"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-brand">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{item.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">{item.text}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{formatRelative(item.at)}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
