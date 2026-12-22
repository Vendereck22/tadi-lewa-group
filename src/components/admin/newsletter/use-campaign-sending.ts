import { useEffect, useRef, useState } from "react";
import type { BatchResult, CampaignProgress } from "@/lib/admin/newsletter";

export type Sending = {
  status: "envoi" | "arret" | "fini";
  progress: CampaignProgress;
  error?: string;
};

const RETRY_DELAY = 3000;
const MAX_STALLS = 3;

/** Demande les groupes l'un après l'autre jusqu'au dernier destinataire. */
export function useCampaignSending(onSendBatch: (id: string) => Promise<BatchResult>) {
  const [sending, setSending] = useState<Sending | null>(null);
  const stopRequested = useRef(false);
  const running = sending?.status === "envoi";

  // Fermer l'onglet arrête l'envoi (il pourra reprendre) : le navigateur demande confirmation.
  useEffect(() => {
    if (!running) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [running]);

  async function send(id: string, start: CampaignProgress) {
    stopRequested.current = false;
    let progress = start;
    let stalls = 0;
    setSending({ status: "envoi", progress });

    while (true) {
      const result = await onSendBatch(id).catch(
        (): BatchResult => ({ ok: false, error: "Connexion interrompue. Vérifiez internet, puis reprenez l'envoi." }),
      );
      if (!result.ok) {
        setSending({ status: "arret", progress, error: result.error });
        return;
      }
      // Rien n'a avancé : les derniers destinataires sont traités par un autre onglet
      stalls = result.progress.pending === progress.pending ? stalls + 1 : 0;
      progress = result.progress;

      const error = result.error ?? (stalls >= MAX_STALLS ? "Cet envoi est déjà en cours ailleurs. Revenez dans quelques minutes." : undefined);
      const finished = progress.pending === 0;
      const stopped = !finished && (error !== undefined || stopRequested.current);
      setSending({ status: finished ? "fini" : stopped ? "arret" : "envoi", progress, error: finished ? undefined : error });
      if (finished || stopped) return;
      if (stalls > 0) await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
    }
  }

  return {
    sending,
    running,
    send,
    stop: () => {
      stopRequested.current = true;
    },
    reset: () => setSending(null),
  };
}
