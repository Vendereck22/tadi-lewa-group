import { PenLine } from "lucide-react";
import type { Recipients } from "@/components/admin/newsletter/use-recipients";
import { Button } from "@/components/ui/button";
import { plural } from "@/lib/admin/activity";

type Props = {
  recipients: Recipients;
  /** Personnes à cocher dans la liste filtrée, toutes pages confondues */
  selectable: number;
  /** « abonné », « exposant » */
  word: string;
  onWrite: () => void;
};

/** Au-dessus d'une liste à cocher : le compte, « Tout cocher » et « Écrire un message » */
export function RecipientsBar({ recipients, selectable, word, onWrite }: Props) {
  const { size } = recipients.selected;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <p className="text-sm font-medium" aria-live="polite">
        {size === 0 ? "Cochez les destinataires de votre message." : `${plural(size, word)} ${size > 1 ? "cochés" : "coché"}`}
      </p>
      <div className="flex flex-wrap gap-2">
        {selectable > 0 && (
          <Button variant="secondary" size="sm" disabled={recipients.pending} onClick={recipients.selectAll}>
            Tout cocher ({selectable.toLocaleString("fr-FR")})
          </Button>
        )}
        {size > 0 && (
          <Button variant="ghost" size="sm" onClick={recipients.clear}>
            Tout décocher
          </Button>
        )}
      </div>
      <Button className="w-full sm:ml-auto sm:w-auto" disabled={size === 0} onClick={onWrite}>
        <PenLine /> Écrire un message
      </Button>
    </div>
  );
}
