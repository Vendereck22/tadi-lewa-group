"use client";

import { Loader2 } from "lucide-react";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { AccessState } from "@/lib/actions/badge";

type Props = { action: (previous: AccessState, data: FormData) => Promise<AccessState> };

/** Demandé au premier badge scanné ; le téléphone retient ensuite l'accès. */
export function AccessForm({ action }: Props) {
  const [state, submit, pending] = useActionState(action, null);
  const invalid = state !== null;

  return (
    <form action={submit} noValidate className="rounded-2xl bg-card p-6 shadow-card sm:p-8 dark:bg-secondary/60">
      <h1 className="text-2xl font-extrabold">Contrôle des badges</h1>
      <p className="mt-2 text-muted-foreground">Page réservée à l&apos;équipe d&apos;accueil de la foire.</p>
      <Field data-invalid={invalid} className="mt-6 gap-2">
        <FieldLabel htmlFor="code-acces" className="font-semibold">
          Code d&apos;accès
        </FieldLabel>
        <Input
          id="code-acces"
          name="code"
          defaultValue={state?.value}
          placeholder="ABC-234"
          maxLength={12}
          autoComplete="off"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          aria-invalid={invalid}
          aria-describedby="code-acces-aide"
          className="h-14 rounded-md bg-background px-4 text-center font-heading text-2xl font-bold tracking-widest uppercase placeholder:font-medium placeholder:text-muted-foreground/50 md:text-2xl"
        />
        {invalid && <FieldError>{state.error}</FieldError>}
        <FieldDescription id="code-acces-aide">
          6 caractères, donnés par votre responsable. À saisir une seule fois sur ce téléphone.
        </FieldDescription>
      </Field>
      <Button type="submit" size="xl" disabled={pending} className="mt-6 w-full font-semibold">
        {pending && <Loader2 className="animate-spin" />} Valider
      </Button>
    </form>
  );
}
