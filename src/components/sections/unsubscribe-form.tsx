"use client";

import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { unsubscribeNewsletter } from "@/lib/actions/newsletter";

/** Un clic est demandé : un antivirus qui ouvre le lien de l'email ne désabonne personne. */
export function UnsubscribeForm({ token, contactEmail }: { token: string; contactEmail: string }) {
  const t = useTranslations("unsubscribePage");
  const [state, setState] = useState<"ask" | "done" | "invalid">(token ? "ask" : "invalid");
  const [pending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      const result = await unsubscribeNewsletter(token).catch(() => "unavailable" as const);
      if (result === "unavailable") toast.error(t("unavailable"));
      else setState(result);
    });
  }

  const title = { ask: t("title"), done: t("doneTitle"), invalid: t("invalidTitle") }[state];
  const mailLink = () => (
    <a href={`mailto:${contactEmail}`} className="font-semibold text-primary underline underline-offset-4">
      {contactEmail}
    </a>
  );
  const text = { ask: t("text"), done: t("doneText"), invalid: t.rich("invalidText", { email: mailLink }) }[state];

  return (
    <div className="max-w-xl text-center" aria-live="polite">
      <h1 className="text-3xl font-extrabold md:text-4xl">{title}</h1>
      <p className="mt-4 text-muted-foreground md:text-lg">{text}</p>
      <div className="mt-8">
        {state === "ask" ? (
          <Button size="xl" className="font-semibold" disabled={pending} onClick={confirm}>
            {pending && <Loader2 className="animate-spin" />}
            {t("confirm")}
          </Button>
        ) : (
          <Button size="xl" variant="outline" className="font-semibold" asChild>
            <Link href="/">{t("backHome")}</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
