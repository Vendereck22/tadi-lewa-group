"use client";

import { Copy, KeyRound, Loader2, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { Button } from "@/components/ui/button";
import { formatAccessCode, type EntranceCodeInfo } from "@/lib/admin/entrance-code";
import type { AdminActionResult } from "@/lib/admin/run-action";

type Props = {
  /** Code en cours */
  current: EntranceCodeInfo | null;
  /** Le code QR des badges ouvre une page : le site est en ligne */
  opensSite: boolean;
  onGenerate: () => Promise<AdminActionResult>;
  onStop: () => Promise<AdminActionResult>;
};

const offline = { ok: false as const, error: "Connexion interrompue. Réessayez." };
const MINUTE = 60_000;

/** « 47 h 59 min » */
function formatRemaining(milliseconds: number) {
  const minutes = Math.floor(milliseconds / MINUTE);
  if (minutes < 1) return "moins d'une minute";
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours} h ${minutes % 60} min` : `${minutes} min`;
}

function Remaining({ current: { expiresAt, now: start } }: { current: EntranceCodeInfo }) {
  const router = useRouter();
  const [now, setNow] = useState(start);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
      // Expiré : la carte repasse à « Générer un code »
      if (Date.now() >= expiresAt) router.refresh();
    }, MINUTE / 4);
    return () => clearInterval(timer);
  }, [expiresAt, router]);

  return now >= expiresAt ? "Expiré" : `Encore ${formatRemaining(expiresAt - now)}`;
}

/** Code partagé qui ouvre les badges scannés avec un téléphone, sans compte admin */
export function EntranceCodeCard({ current, opensSite, onGenerate, onStop }: Props) {
  const [confirming, setConfirming] = useState<"remplacer" | "arreter" | null>(null);
  // Gardé pendant la fermeture de la fenêtre, pour que son texte ne change pas
  const [asked, setAsked] = useState<"remplacer" | "arreter">("remplacer");
  const [pending, startTransition] = useTransition();

  function ask(change: "remplacer" | "arreter") {
    setAsked(change);
    setConfirming(change);
  }

  function run(change: () => Promise<AdminActionResult>, message: string) {
    startTransition(async () => {
      const result = await change().catch(() => offline);
      setConfirming(null);
      if (result.ok) toast.success(message);
      else toast.error(result.error);
    });
  }

  async function copy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("Code copié");
    } catch {
      toast.error("Copie impossible. Recopiez le code à la main.");
    }
  }

  const code = current && formatAccessCode(current.code);

  return (
    <section
      id="code-acces"
      aria-labelledby="code-acces-titre"
      className="scroll-mt-28 rounded-2xl bg-card p-5 shadow-card sm:p-6 dark:bg-secondary/60"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
        <div className="max-w-xl">
          <h2 id="code-acces-titre" className="text-lg font-bold">
            Code d&apos;accès pour l&apos;entrée
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Les agents scannent un badge avec la caméra de leur téléphone, puis saisissent ce code une seule fois. Il ouvre
            tous les badges pendant 48 heures, sans compte admin.
          </p>
        </div>
        {!current && (
          <Button
            className="w-full sm:w-auto"
            disabled={pending}
            onClick={() => run(onGenerate, "Code généré")}
          >
            {pending ? <Loader2 className="animate-spin" /> : <KeyRound />} Générer un code
          </Button>
        )}
      </div>

      {current && code && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-5 rounded-xl bg-secondary/60 p-5">
          <div>
            <p className="font-heading text-4xl font-extrabold tracking-widest tabular-nums select-all">{code}</p>
            <p className="mt-2 text-sm font-medium tabular-nums">
              <Remaining key={current.expiresAt} current={current} />
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Jusqu&apos;au {current.until} · généré par {current.createdBy}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => copy(code)}>
              <Copy /> Copier
            </Button>
            <Button variant="outline" disabled={pending} onClick={() => ask("remplacer")}>
              <RefreshCw /> Nouveau code
            </Button>
            <Button variant="ghost" className="text-destructive hover:text-destructive" disabled={pending} onClick={() => ask("arreter")}>
              Arrêter
            </Button>
          </div>
        </div>
      )}

      {!opensSite && (
        <p className="mt-4 text-sm text-muted-foreground">
          Cette copie du site n&apos;est pas en ligne : la caméra d&apos;un téléphone n&apos;ouvre que les badges imprimés ou
          envoyés depuis l&apos;administration en ligne.
        </p>
      )}

      <DeleteDialog
        open={confirming !== null}
        onOpenChange={(open) => !open && setConfirming(null)}
        title={asked === "remplacer" ? "Remplacer ce code ?" : "Arrêter ce code ?"}
        text={
          asked === "remplacer"
            ? "Le code actuel ne marchera plus. Tous les agents devront saisir le nouveau au prochain badge."
            : "Les agents n'ouvriront plus aucun badge, même sur les téléphones qui ont déjà saisi le code."
        }
        confirmLabel={asked === "remplacer" ? "Remplacer" : "Arrêter le code"}
        pending={pending}
        onConfirm={() =>
          asked === "remplacer" ? run(onGenerate, "Nouveau code généré") : run(onStop, "Code arrêté")
        }
      />
    </section>
  );
}
