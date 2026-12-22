"use client";

import { CircleCheck, CircleX, Loader2, TriangleAlert } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Arrival, CheckInResult } from "@/lib/admin/entrance";
import type { FairItem } from "@/lib/admin/fairs";

type Props = {
  fair: Pick<FairItem, "id" | "state">;
  code: string;
  /** Arrivée du jour, si elle était déjà notée à l'ouverture de la page */
  arrival: Arrival | null;
  onCheckIn: (fairId: string, text: string) => Promise<CheckInResult>;
};

/** Haut de la fiche d'un badge scanné : dit si le badge est bon, et note l'arrivée. */
export function BadgeCheck({ fair, code, arrival, onCheckIn }: Props) {
  const [status, setStatus] = useState(arrival && { arrival, already: true });
  const [pending, startTransition] = useTransition();

  function checkIn() {
    startTransition(async () => {
      const result = await onCheckIn(fair.id, code).catch(() => null);
      if (result?.ok) setStatus(result);
      else toast.error(result?.error ?? "Connexion interrompue. Réessayez.");
    });
  }

  const over = fair.state === "Terminée";
  const Icon = over ? CircleX : status?.already ? TriangleAlert : CircleCheck;
  const title = over
    ? "Foire terminée"
    : !status
      ? "Badge valable"
      : status.already
        ? "Badge déjà utilisé"
        : "Arrivée notée";

  return (
    <div aria-live="polite">
      <div className="flex items-center gap-3">
        <Icon aria-hidden="true" className={`size-8 shrink-0 ${over || status?.already ? "text-destructive" : "text-brand"}`} />
        <h1 className="text-2xl font-extrabold">{title}</h1>
      </div>
      {status && !over && (
        <p className="mt-3">
          {status.already ? "Arrivée notée aujourd'hui à" : "Aujourd'hui à"} <strong className="tabular-nums">{status.arrival.time}</strong>, par{" "}
          {status.arrival.notedBy}.
        </p>
      )}
      {fair.state === "À venir" && (
        <p className="mt-3">La foire n&apos;a pas commencé : l&apos;arrivée se confirmera à partir du premier jour.</p>
      )}
      {!status && fair.state === "En cours" && (
        <Button size="lg" className="mt-5 w-full" disabled={pending} onClick={checkIn}>
          {pending && <Loader2 className="animate-spin" />} Confirmer l&apos;arrivée
        </Button>
      )}
    </div>
  );
}
