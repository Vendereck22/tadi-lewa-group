import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { getAdminNavGroupLabel, type AdminNavItem } from "@/lib/admin/navigation";

type HeaderProps = {
  item: AdminNavItem;
  /** Petit titre au-dessus (par défaut : la rubrique du menu) */
  eyebrow?: string;
  /** Lien de retour affiché au-dessus de l'en-tête */
  back?: { href: string; label: string };
  actions?: ReactNode;
};

export function AdminPageHeader({ item, eyebrow, back, actions }: HeaderProps) {
  const Icon = item.icon;
  return (
    <div className="flex flex-col gap-4">
      {back && (
        <Link
          href={back.href}
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 gap-4 sm:gap-5">
          <span className="hidden size-14 shrink-0 items-center justify-center rounded-2xl bg-secondary text-brand sm:mt-6 sm:flex">
            <Icon aria-hidden="true" className="size-6" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-widest text-brand uppercase">{eyebrow ?? getAdminNavGroupLabel(item.href)}</p>
            <h1 className="mt-1.5 text-3xl font-extrabold sm:text-4xl">{item.label}</h1>
            <p className="mt-2 text-muted-foreground sm:text-[17px]">{item.description}</p>
          </div>
        </div>
        {actions && <div className="flex flex-wrap gap-2 sm:mt-6">{actions}</div>}
      </div>
    </div>
  );
}
