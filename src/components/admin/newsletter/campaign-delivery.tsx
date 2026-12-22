"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { SendingStatus } from "@/components/admin/newsletter/sending-status";
import { useCampaignSending } from "@/components/admin/newsletter/use-campaign-sending";
import { Button } from "@/components/ui/button";
import { plural } from "@/lib/admin/activity";
import type { BatchResult, CampaignDetails } from "@/lib/admin/newsletter";
import type { AdminActionResult } from "@/lib/admin/run-action";

type Props = {
  campaign: CampaignDetails;
  onRetry: (id: string) => Promise<AdminActionResult>;
  onSendBatch: (id: string) => Promise<BatchResult>;
};

export function CampaignDelivery({ campaign, onRetry, onSendBatch }: Props) {
  const router = useRouter();
  const [preparing, setPreparing] = useState(false);
  const { sending, running, send, stop } = useCampaignSending(onSendBatch);
  const { id, sent, failed, pending, retryable, failures } = campaign;

  const saved = { status: pending > 0 ? ("arret" as const) : ("fini" as const), progress: { sent, failed, pending } };
  const current = sending ?? saved;

  async function resume() {
    await send(id, current.progress);
    router.refresh();
  }

  async function retry() {
    setPreparing(true);
    const result = await onRetry(id).catch(() => ({ ok: false as const, error: "Connexion interrompue. Réessayez." }));
    setPreparing(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    await send(id, { sent, failed: failed - retryable, pending: pending + retryable });
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <SendingStatus sending={current}>
        {running && (
          <Button variant="outline" onClick={stop}>
            Arrêter l&apos;envoi
          </Button>
        )}
        {!running && current.progress.pending > 0 && <Button onClick={resume}>Reprendre l&apos;envoi</Button>}
        {!running && current.progress.pending === 0 && retryable > 0 && (
          <Button disabled={preparing} onClick={retry}>
            Réessayer {retryable > 1 ? `les ${plural(retryable, "échec")}` : "l'échec"}
          </Button>
        )}
      </SendingStatus>

      {failures.length > 0 && (
        <section className="rounded-2xl bg-card p-5 shadow-card dark:bg-secondary/60">
          <h2 className="text-lg font-bold">Emails non envoyés</h2>
          <ul className="mt-4 flex flex-col gap-4 text-sm">
            {failures.map((failure) => (
              <li key={failure.id}>
                <p className="font-medium break-all">{failure.email}</p>
                <p className="mt-0.5 text-muted-foreground">{failure.reason}</p>
              </li>
            ))}
          </ul>
          {failed > failures.length && (
            <p className="mt-4 text-sm text-muted-foreground">
              Les {failures.length} premiers sur {failed.toLocaleString("fr-FR")}.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
