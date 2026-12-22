import { CheckCircle2, Loader2, PauseCircle } from "lucide-react";
import type { ReactNode } from "react";
import type { Sending } from "@/components/admin/newsletter/use-campaign-sending";
import { plural } from "@/lib/admin/activity";

/** Avancement d'un envoi, puis son résultat */
export function SendingStatus({ sending, children }: { sending: Sending; children?: ReactNode }) {
  const { status, progress, error } = sending;
  const total = progress.sent + progress.failed + progress.pending;
  const done = total - progress.pending;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const Icon = { envoi: Loader2, arret: PauseCircle, fini: CheckCircle2 }[status];
  const title = {
    envoi: "Envoi en cours…",
    arret: "Envoi arrêté",
    fini: progress.sent > 0 ? "Message envoyé" : "Aucun message envoyé",
  }[status];

  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-secondary/60 p-5" role="status">
      <p className="flex items-center gap-2.5 text-lg font-bold">
        <Icon aria-hidden="true" className={status === "envoi" ? "size-5 animate-spin text-brand" : "size-5 text-brand"} />
        {title}
      </p>
      <div
        role="progressbar"
        aria-label="Avancement de l'envoi"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 overflow-hidden rounded-full bg-background"
      >
        <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${percent}%` }} />
      </div>
      <p className="text-sm text-muted-foreground">
        {plural(progress.sent, "email")} {progress.sent > 1 ? "envoyés" : "envoyé"} sur {total.toLocaleString("fr-FR")}
        {progress.failed > 0 && ` · ${plural(progress.failed, "échec")}`}
        {status !== "fini" && ` · ${progress.pending.toLocaleString("fr-FR")} en attente`}
      </p>
      {status === "envoi" && <p className="text-sm">Gardez cette page ouverte jusqu&apos;à la fin.</p>}
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
