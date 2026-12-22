"use client";

import { CircleCheck, CircleX, Loader2, TriangleAlert } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { CheckInResult } from "@/lib/admin/entrance";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onScan: (text: string) => Promise<CheckInResult>;
};

/** Temps entre deux lectures de l'image */
const SCAN_DELAY = 150;
/** Côté de l'image analysée, en pixels : assez pour un badge tenu à bout de bras, rapide sur un téléphone */
const FRAME_SIZE = 480;
/** Un badge resté devant la caméra n'est pas relu : il faut l'éloigner pendant ce temps */
const SAME_BADGE_DELAY = 3000;
/** Réseau coupé : le badge resté devant la caméra est renvoyé après ce temps */
const RETRY_DELAY = 2000;

function cameraError(error: unknown) {
  if (!window.isSecureContext) return "La caméra ne marche que sur une adresse sécurisée, en https.";
  const { name } = (error ?? {}) as { name?: string };
  if (name === "NotAllowedError") return "Autorisez la caméra pour ce site dans les réglages du navigateur, puis réessayez.";
  if (name === "NotFoundError") return "Aucune caméra sur cet appareil.";
  return "La caméra ne répond pas. Fermez les autres applications qui l'utilisent, puis réessayez.";
}

function Scanner({ onScan }: Pick<Props, "onScan">) {
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<CheckInResult | null>(null);

  /** Renvoie false si la réponse n'est pas arrivée */
  const check = useEffectEvent(async (text: string) => {
    setChecking(true);
    const answer = await onScan(text).catch(() => null);
    setChecking(false);
    setResult(answer ?? { ok: false, error: "Connexion interrompue. Gardez le badge devant la caméra." });
    navigator.vibrate?.(answer?.ok && !answer.already ? 80 : [120, 80, 120]);
    return answer !== null;
  });

  useEffect(() => {
    let stopped = false;
    let stream: MediaStream | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function start(element: HTMLVideoElement) {
      const [{ default: readQr }, camera] = await Promise.all([
        import("jsqr"),
        navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } } }),
      ]);
      stream = camera;
      if (stopped) {
        camera.getTracks().forEach((track) => track.stop());
        return;
      }
      element.srcObject = camera;
      await element.play();
      setReady(true);

      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = FRAME_SIZE;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      let last = { text: "", seenAt: 0 };

      const scan = async () => {
        if (stopped || !context) return;
        let delay = SCAN_DELAY;
        // Le carré central, celui que montre l'écran
        const side = Math.min(element.videoWidth, element.videoHeight);
        if (side > 0) {
          const [x, y] = [(element.videoWidth - side) / 2, (element.videoHeight - side) / 2];
          context.drawImage(element, x, y, side, side, 0, 0, FRAME_SIZE, FRAME_SIZE);
          const { data } = context.getImageData(0, 0, FRAME_SIZE, FRAME_SIZE);
          const text = readQr(data, FRAME_SIZE, FRAME_SIZE, { inversionAttempts: "dontInvert" })?.data;
          if (text) {
            const isNew = text !== last.text || Date.now() - last.seenAt > SAME_BADGE_DELAY;
            if (isNew && !(await check(text))) delay = RETRY_DELAY;
            else last = { text, seenAt: Date.now() };
          }
        }
        // Fenêtre fermée pendant la réponse du serveur
        if (!stopped) timer = setTimeout(scan, delay);
      };
      scan();
    }

    if (video.current) {
      start(video.current).catch((error: unknown) => {
        if (!stopped) setProblem(cameraError(error));
      });
    }
    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  if (problem) {
    return (
      <p role="alert" className="rounded-xl bg-secondary p-4 text-sm leading-relaxed">
        {problem} Vous pouvez aussi chercher le nom ou le code du badge dans la liste.
      </p>
    );
  }

  const Icon = !result?.ok ? CircleX : result.already ? TriangleAlert : CircleCheck;
  return (
    <>
      <div className="relative aspect-square overflow-hidden rounded-xl bg-black">
        <video ref={video} muted playsInline className="size-full object-cover" />
        <span aria-hidden="true" className="absolute inset-[18%] rounded-2xl border-4 border-white/80" />
        {(!ready || checking) && (
          <span className="absolute inset-0 grid place-content-center bg-black/50 text-white">
            <Loader2 aria-hidden="true" className="size-8 animate-spin" />
          </span>
        )}
      </div>
      <div
        aria-live="assertive"
        className={cn(
          "flex min-h-24 items-center gap-4 rounded-xl p-4",
          !result ? "bg-secondary" : result.ok && !result.already ? "bg-brand text-brand-foreground" : "bg-[#c62828] text-white",
        )}
      >
        {!result ? (
          <p className="text-sm text-muted-foreground">Placez le code QR dans le cadre.</p>
        ) : (
          <>
            <Icon aria-hidden="true" className="size-9 shrink-0" />
            {result.ok ? (
              <div className="min-w-0">
                <p className="font-bold">
                  {result.already ? `Badge déjà utilisé à ${result.arrival.time}` : "Arrivée notée"} · Table {result.number}
                </p>
                <p className="break-words">{result.name}</p>
                {result.company && <p className="text-sm break-words">{result.company}</p>}
              </div>
            ) : (
              <p className="min-w-0 font-bold">{result.error}</p>
            )}
          </>
        )}
      </div>
    </>
  );
}

export function BadgeScanner({ open, onOpenChange, onScan }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[96dvh] overflow-y-auto sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Scanner un badge</DialogTitle>
          <DialogDescription>Les badges se scannent l&apos;un après l&apos;autre, sans toucher l&apos;écran.</DialogDescription>
        </DialogHeader>
        {/* Monté seulement à l'ouverture : la caméra s'éteint à la fermeture */}
        <Scanner onScan={onScan} />
      </DialogContent>
    </Dialog>
  );
}
