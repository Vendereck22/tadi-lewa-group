import { Loader2, Save } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type Props = {
  /** Absent : formulaire toujours affiché, sans page à quitter */
  cancelHref?: string;
  submitLabel: string;
  submitting: boolean;
  /** Envoi d'un fichier en cours : l'enregistrement attend */
  waiting?: boolean;
};

export function FormFooter({ cancelHref, submitLabel, submitting, waiting }: Props) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 flex justify-end gap-3 border-t bg-background/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6">
      {cancelHref && (
        <Button type="button" variant="outline" asChild>
          <Link href={cancelHref}>Annuler</Link>
        </Button>
      )}
      <Button type="submit" disabled={submitting || waiting}>
        {submitting ? <Loader2 className="animate-spin" /> : <Save />}
        {submitting ? "Enregistrement…" : submitLabel}
      </Button>
    </div>
  );
}
