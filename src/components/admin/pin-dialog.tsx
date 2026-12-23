"use client";

import { Loader2 } from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import type { PinSent } from "@/lib/actions/admin-auth";
import { PIN_LENGTH, PIN_MINUTES } from "@/lib/admin/pin";
import { cn } from "@/lib/utils";

const OFFLINE = "Connexion impossible. Vérifiez votre accès à internet, puis réessayez.";

type FormProps = {
  /** Adresse qui a reçu le code */
  email: string;
  /** Secondes à attendre avant de pouvoir demander un autre code */
  resendIn: number;
  onResend: () => Promise<PinSent>;
  /** Renvoie le message à afficher si le code est refusé ; rien s'il est accepté */
  onSubmit: (pin: string) => Promise<string | undefined>;
};

type Props = FormProps & { open: boolean; onOpenChange: (open: boolean) => void };

/** Fenêtre ouverte après le mot de passe, pour saisir le code reçu par email */
export function PinDialog({ open, onOpenChange, ...form }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Plus haut sur téléphone, pour rester au-dessus du clavier */}
      <DialogContent
        className="top-[32%] gap-6 sm:top-1/2 sm:max-w-sm sm:p-8"
        onInteractOutside={(event) => event.preventDefault()}
      >
        <PinForm {...form} />
      </DialogContent>
    </Dialog>
  );
}

function PinForm({ email, resendIn, onResend, onSubmit }: FormProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"code" | "envoi" | null>(null);
  const [resent, setResent] = useState(false);
  const [wait, setWait] = useState(resendIn);
  const input = useRef<HTMLInputElement>(null);

  const waiting = wait > 0;
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => setWait((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => clearInterval(timer);
  }, [waiting]);

  async function submit(value: string) {
    if (pending || value.length < PIN_LENGTH) return;
    setPending("code");
    let refusal: string | undefined;
    try {
      refusal = await onSubmit(value);
    } catch (failure) {
      // Code accepté : Next.js ouvre l'administration
      unstable_rethrow(failure);
      refusal = OFFLINE;
    }
    if (refusal) {
      setPin("");
      setError(refusal);
      setPending(null);
    }
  }

  async function resend() {
    if (pending || waiting) return;
    setPending("envoi");
    setResent(false);
    const result = await onResend().catch((): PinSent => ({ error: OFFLINE }));
    setPending(null);
    if ("error" in result) return setError(result.error);
    setPin("");
    setError(null);
    setResent(true);
    setWait(result.resendIn);
    input.current?.focus();
  }

  function change(text: string) {
    if (pending) return;
    const value = text.replace(/\D/g, "").slice(0, PIN_LENGTH);
    setPin(value);
    if (value) setError(null);
    if (value.length === PIN_LENGTH && value !== pin) void submit(value);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void submit(pin);
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-6">
      <DialogHeader className="text-center sm:text-center">
        <DialogTitle className="text-2xl font-bold">Code PIN</DialogTitle>
        <DialogDescription>
          Saisissez le code à {PIN_LENGTH} chiffres envoyé à{" "}
          <strong className="font-semibold break-words text-foreground">{email}</strong>. Il est valable {PIN_MINUTES}{" "}
          minutes.
        </DialogDescription>
      </DialogHeader>

      <Field data-invalid={error !== null} className="gap-3">
        <FieldLabel htmlFor="code-pin" className="sr-only">
          Code PIN reçu par email
        </FieldLabel>
        <div className="relative">
          {/* Un seul vrai champ, invisible, posé sur les six cases : collage, clavier et lecteur d'écran marchent */}
          <input
            ref={input}
            id="code-pin"
            value={pin}
            onChange={(event) => change(event.target.value)}
            readOnly={pending !== null}
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-invalid={error !== null}
            aria-describedby={error ? "code-pin-erreur" : undefined}
            className="peer absolute inset-0 z-10 size-full cursor-pointer text-base opacity-0"
          />
          <PinBoxes pin={pin} invalid={error !== null} />
        </div>
        {error && (
          <FieldError id="code-pin-erreur" className="text-center">
            {error}
          </FieldError>
        )}
      </Field>

      <div className="grid gap-4">
        <Button
          type="submit"
          size="xl"
          disabled={pending !== null || pin.length < PIN_LENGTH}
          className="w-full font-semibold"
        >
          {pending === "code" && <Loader2 className="animate-spin" />}
          {pending === "code" ? "Vérification…" : "Entrer"}
        </Button>
        <div className="grid justify-items-center gap-1 text-center text-sm text-muted-foreground">
          <p aria-live="polite">
            {resent ? "Nouveau code envoyé. L'ancien ne marche plus." : "Rien reçu ? Regardez aussi dans les spams."}
          </p>
          <Button
            type="button"
            variant="link"
            size="sm"
            disabled={pending !== null || waiting}
            onClick={resend}
            className="tabular-nums"
          >
            {pending === "envoi" ? "Envoi…" : waiting ? `Renvoyer un code dans ${wait} s` : "Renvoyer un code"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function PinBoxes({ pin, invalid }: { pin: string; invalid: boolean }) {
  const active = Math.min(pin.length, PIN_LENGTH - 1);
  return (
    <div aria-hidden className="group grid grid-cols-6 gap-2 peer-focus:[&_[data-active=true]]:ring-2">
      {Array.from({ length: PIN_LENGTH }, (_, index) => (
        <span
          key={index}
          data-active={index === active}
          className={cn(
            "flex h-14 items-center justify-center rounded-md bg-secondary text-2xl font-bold text-foreground ring-primary",
            invalid && "bg-destructive/10 ring-destructive",
          )}
        >
          {pin[index]}
        </span>
      ))}
    </div>
  );
}
