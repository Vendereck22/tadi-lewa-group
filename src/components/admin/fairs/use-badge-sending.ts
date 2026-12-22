import { useEffect, useRef, useState } from "react";
import { BADGE_BATCH, type SendBadgesResult } from "@/lib/admin/badges";

export type BadgeSending = {
  running: boolean;
  total: number;
  sent: number;
  failures: { name: string; reason: string }[];
  /** Pourquoi l'envoi s'est arrêté avant la fin */
  error?: string;
};

/** Demande les groupes l'un après l'autre jusqu'au dernier badge. */
export function useBadgeSending(onSend: (ids: string[]) => Promise<SendBadgesResult>) {
  const [sending, setSending] = useState<BadgeSending | null>(null);
  const stopRequested = useRef(false);
  const running = sending?.running ?? false;

  // Fermer l'onglet arrête l'envoi : le navigateur demande confirmation.
  useEffect(() => {
    if (!running) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [running]);

  async function send(ids: string[]) {
    stopRequested.current = false;
    let state: BadgeSending = { running: true, total: ids.length, sent: 0, failures: [] };
    setSending(state);

    for (let index = 0; index < ids.length; index += BADGE_BATCH) {
      if (stopRequested.current) {
        state = { ...state, error: "Envoi arrêté à votre demande." };
        break;
      }
      const result = await onSend(ids.slice(index, index + BADGE_BATCH)).catch(
        (): SendBadgesResult => ({
          ok: false,
          error: "Connexion interrompue. Vérifiez la colonne « Email » avant de recommencer.",
        }),
      );
      if (!result.ok) {
        state = { ...state, error: result.error };
        break;
      }
      state = {
        ...state,
        sent: state.sent + result.sent.length,
        failures: [...state.failures, ...result.failures],
        error: result.stopped,
      };
      if (result.stopped) break;
      setSending(state);
    }
    setSending({ ...state, running: false });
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
