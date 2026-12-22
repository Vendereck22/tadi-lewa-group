"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Hourglass, Loader2, MailCheck, Send } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { TextField } from "@/components/admin/form/text-field";
import { MessagePreview } from "@/components/admin/newsletter/message-preview";
import { SendingStatus } from "@/components/admin/newsletter/sending-status";
import { useCampaignSending } from "@/components/admin/newsletter/use-campaign-sending";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { plural } from "@/lib/admin/activity";
import {
  audiences,
  campaignHref,
  messageLimits,
  newsletterMessageSchema,
  type BatchResult,
  type NewsletterMessageValues,
} from "@/lib/admin/newsletter";
import type { AdminActionResult } from "@/lib/admin/run-action";
import type { NewsletterFooter } from "@/lib/newsletter-email";

/** Secondes pour annuler un message parti en un clic */
const UNDO_DELAY = 5;

export type ComposerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recipients: ReadonlySet<string>;
  /** Tous les emails sont partis */
  onSent: () => void;
  /** Les réglages SMTP sont remplis */
  configured: boolean;
  /** Adresse du compte connecté, pour l'essai */
  adminEmail: string;
  footer: NewsletterFooter;
  onTest: (values: NewsletterMessageValues) => Promise<AdminActionResult>;
  onStart: (
    values: NewsletterMessageValues,
    ids: string[],
  ) => Promise<{ ok: true; id: string; total: number } | { ok: false; error: string }>;
  onSendBatch: (id: string) => Promise<BatchResult>;
};

export function MessageComposer({
  open,
  onOpenChange,
  recipients,
  onSent,
  configured,
  adminEmail,
  footer,
  onTest,
  onStart,
  onSendBatch,
}: ComposerProps) {
  const router = useRouter();
  // Le brouillon reste en mémoire quand le panneau est fermé
  const { control, handleSubmit, reset } = useForm<NewsletterMessageValues>({
    resolver: zodResolver(newsletterMessageSchema),
    defaultValues: { subject: "", body: "" },
  });
  const message = useWatch({ control });
  const [view, setView] = useState("ecrire");
  const [busy, setBusy] = useState<"essai" | "depart" | null>(null);
  const [toConfirm, setToConfirm] = useState<NewsletterMessageValues | null>(null);
  const [campaignId, setCampaignId] = useState<string | null>(null);
  const { sending, running, send, stop, reset: resetSending } = useCampaignSending(onSendBatch);

  // Envoi en un clic : le message attend quelques secondes avant de partir
  const [held, setHeld] = useState<{ values: NewsletterMessageValues; seconds: number } | null>(null);

  const { audience } = footer;
  const { word, oneClick } = audiences[audience];
  const count = plural(recipients.size, word);
  const showErrors = () => {
    setView("ecrire");
    toast.error("Certains champs sont à corriger");
  };

  async function test(values: NewsletterMessageValues) {
    setBusy("essai");
    const result = await onTest(values).catch(() => ({ ok: false as const, error: "Connexion interrompue. Réessayez." }));
    setBusy(null);
    if (result.ok) toast.success("Essai envoyé", { description: `Regardez la boîte de ${adminEmail}.` });
    else toast.error(result.error);
  }

  async function start(values: NewsletterMessageValues) {
    if (busy) return;
    setBusy("depart");
    const result = await onStart(values, [...recipients]).catch(() => ({
      ok: false as const,
      error: "Connexion interrompue. Avant de recommencer, regardez dans « Messages envoyés ».",
    }));
    setBusy(null);
    setToConfirm(null);
    setHeld(null);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    // Enregistré : la suite se reprend depuis « Messages envoyés », jamais en recommençant ici
    setCampaignId(result.id);
    reset();
    onSent();
    await send(result.id, { sent: 0, failed: 0, pending: result.total });
    router.refresh();
  }

  const countDown = useEffectEvent(() => {
    if (!held) return;
    setHeld({ ...held, seconds: held.seconds - 1 });
    if (held.seconds === 1) void start(held.values);
  });
  const secondsLeft = held?.seconds ?? 0;
  useEffect(() => {
    if (secondsLeft === 0) return;
    const timer = setTimeout(countDown, 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  function cancelHeld() {
    setHeld(null);
    toast.info("Envoi annulé", { description: "Votre message est toujours là." });
  }

  function changeOpen(next: boolean) {
    if (running || busy === "depart") {
      toast.info("Envoi en cours : attendez la fin ou arrêtez-le.");
      return;
    }
    if (held) cancelHeld();
    onOpenChange(next);
    if (!next) {
      resetSending();
      setView("ecrire");
    }
  }

  return (
    <>
      <Sheet open={open} onOpenChange={changeOpen}>
        <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-2xl">
          <SheetHeader className="p-6 pr-12">
            <SheetTitle className="text-xl font-bold">Écrire un message</SheetTitle>
            <SheetDescription>
              {sending
                ? `Chaque ${word} reçoit son propre email : il ne voit pas les autres adresses.`
                : `Pour ${count}. Chacun reçoit son propre email : il ne voit pas les autres adresses.`}
              {audience === "EXPOSANTS" && " Une adresse inscrite plusieurs fois ne reçoit le message qu'une fois."}
            </SheetDescription>
          </SheetHeader>

          {held ? (
            <div className="px-6 pb-6">
              <div className="flex flex-col gap-4 rounded-2xl bg-secondary/60 p-5" role="status">
                <p className="flex items-center gap-2.5 text-lg font-bold">
                  <Hourglass aria-hidden="true" className="size-5 text-brand" />
                  {secondsLeft > 0 ? `Envoi à ${count} dans ${plural(secondsLeft, "seconde")}` : "Préparation de l'envoi…"}
                </p>
                <p className="text-sm text-muted-foreground">« {held.values.subject} »</p>
                {secondsLeft > 0 && (
                  <Button variant="outline" className="w-fit" onClick={cancelHeld}>
                    Annuler l&apos;envoi
                  </Button>
                )}
              </div>
            </div>
          ) : sending ? (
            <div className="px-6 pb-6">
              <SendingStatus sending={sending}>
                {running ? (
                  <Button variant="outline" onClick={stop}>
                    Arrêter l&apos;envoi
                  </Button>
                ) : (
                  <>
                    {sending.status === "arret" && campaignId && (
                      <Button onClick={() => send(campaignId, sending.progress).then(() => router.refresh())}>
                        Reprendre l&apos;envoi
                      </Button>
                    )}
                    {campaignId && (
                      <Button variant="outline" asChild>
                        <Link href={campaignHref(audience, campaignId)}>Voir le détail</Link>
                      </Button>
                    )}
                    <Button variant="ghost" onClick={() => changeOpen(false)}>
                      Fermer
                    </Button>
                  </>
                )}
              </SendingStatus>
            </div>
          ) : (
            <>
              <div className="flex flex-1 flex-col gap-5 px-6 pb-6">
                {!configured && (
                  <p className="rounded-xl bg-secondary p-4 text-sm leading-relaxed">
                    <strong>L&apos;envoi n&apos;est pas encore configuré.</strong> Vous pouvez préparer le message et voir
                    l&apos;aperçu. Pour l&apos;envoyer, remplissez les lignes <code>SMTP_…</code> du fichier{" "}
                    <code>.env</code>, puis relancez le site.
                  </p>
                )}
                <Tabs value={view} onValueChange={setView} className="gap-5">
                  <TabsList>
                    <TabsTrigger value="ecrire">Écrire</TabsTrigger>
                    <TabsTrigger value="apercu">Aperçu</TabsTrigger>
                  </TabsList>
                  <TabsContent value="ecrire">
                    <FieldGroup className="gap-5">
                      <TextField control={control} name="subject" label="Objet" max={messageLimits.subject} />
                      <TextField
                        control={control}
                        name="body"
                        label="Message"
                        max={messageLimits.body}
                        multiline="min-h-72"
                        description="Laissez une ligne vide entre deux paragraphes. Les adresses en https:// deviennent des liens."
                      />
                    </FieldGroup>
                  </TabsContent>
                  <TabsContent value="apercu">
                    <MessagePreview
                      message={{
                        subject: message.subject || "Objet du message",
                        body: message.body || "Votre message apparaîtra ici.",
                      }}
                      footer={footer}
                    />
                  </TabsContent>
                </Tabs>
              </div>
              <SheetFooter className="sticky bottom-0 mt-auto flex-col gap-2 bg-background/95 p-6 pt-4 backdrop-blur sm:flex-row sm:justify-end">
                <Button variant="secondary" disabled={!configured || busy !== null} onClick={handleSubmit(test, showErrors)}>
                  {busy === "essai" ? <Loader2 className="animate-spin" /> : <MailCheck />} M&apos;envoyer un essai
                </Button>
                <Button
                  disabled={!configured || busy !== null || recipients.size === 0}
                  onClick={handleSubmit(
                    (values) => (oneClick ? setHeld({ values, seconds: UNDO_DELAY }) : setToConfirm(values)),
                    showErrors,
                  )}
                >
                  <Send /> Envoyer à {count}
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>

      <Dialog open={toConfirm !== null} onOpenChange={(next) => !next && busy === null && setToConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Envoyer à {count} ?</DialogTitle>
            <DialogDescription>
              « {toConfirm?.subject} » part tout de suite. Un email envoyé ne peut pas être repris.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={busy !== null}>
                Annuler
              </Button>
            </DialogClose>
            <Button disabled={busy !== null} onClick={() => toConfirm && start(toConfirm)}>
              {busy === "depart" ? <Loader2 className="animate-spin" /> : <Send />} Envoyer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
