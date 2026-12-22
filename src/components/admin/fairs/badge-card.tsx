import { CircleX } from "lucide-react";
import type { ReactNode } from "react";
import { BadgeCheck } from "@/components/admin/fairs/badge-check";
import { formatBadgeCode } from "@/lib/admin/badges";
import type { Arrival, CheckInResult } from "@/lib/admin/entrance";
import type { FairItem } from "@/lib/admin/fairs";

const cardClass = "mx-auto w-full max-w-md rounded-2xl bg-card p-6 shadow-card sm:p-8 dark:bg-secondary/60";

type Props = {
  badge: {
    code: string;
    number: number;
    fair: Pick<FairItem, "id" | "name" | "dates" | "state">;
    exhibitor: { name: string; company: string | null };
    arrival: Arrival | null;
  };
  onCheckIn: (fairId: string, text: string) => Promise<CheckInResult>;
  /** Boutons sous la fiche */
  children?: ReactNode;
};

/** Fiche d'un badge scanné, la même pour l'admin et pour les agents d'entrée */
export function BadgeCard({ badge: { code, number, fair, exhibitor, arrival }, onCheckIn, children }: Props) {
  return (
    <div className={cardClass}>
      <BadgeCheck key={code} fair={{ id: fair.id, state: fair.state }} code={code} arrival={arrival} onCheckIn={onCheckIn} />

      <p className="mt-6 text-sm text-muted-foreground">Table</p>
      <p className="font-heading text-7xl leading-none font-extrabold tabular-nums">{number}</p>
      <p className="mt-6 text-xl font-bold break-words">{exhibitor.name}</p>
      {exhibitor.company && <p className="break-words">{exhibitor.company}</p>}
      <p className="mt-6 font-medium break-words">{fair.name}</p>
      <p className="text-sm text-muted-foreground">
        {fair.dates} · {fair.state}
      </p>
      <p className="mt-1 text-sm text-muted-foreground tabular-nums">Badge {formatBadgeCode(code)}</p>
      {children}
    </div>
  );
}

export function UnknownBadge({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className={cardClass}>
      <div className="flex items-center gap-3">
        <CircleX aria-hidden="true" className="size-8 shrink-0 text-destructive" />
        <h1 className="text-2xl font-extrabold">Badge non reconnu</h1>
      </div>
      <p className="mt-4 text-muted-foreground">{children}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
