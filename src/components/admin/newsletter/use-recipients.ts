import { useState, useTransition } from "react";
import { toast } from "sonner";

export type SelectAll = () => Promise<{ ok: true; ids: string[] } | { ok: false; error: string }>;

/** Personnes cochées pour un message. Gardées quand on change de page ou de filtre. */
export function useRecipients(onSelectAll?: SelectAll) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [pending, startTransition] = useTransition();

  function toggle(ids: string[], checked: boolean) {
    setSelected((current) => {
      const next = new Set(current);
      for (const id of ids) {
        if (checked) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }

  /** Toute la liste filtrée, toutes pages confondues */
  function selectAll() {
    if (!onSelectAll) return;
    startTransition(async () => {
      const result = await onSelectAll().catch(() => ({ ok: false as const, error: "Connexion interrompue. Réessayez." }));
      if (result.ok) toggle(result.ids, true);
      else toast.error(result.error);
    });
  }

  /** État de la case « toute la page » */
  function stateOf(ids: string[]) {
    const checked = ids.filter((id) => selected.has(id)).length;
    if (checked === 0) return false;
    return checked === ids.length ? true : ("indeterminate" as const);
  }

  return { selected, pending, toggle, selectAll, stateOf, clear: () => setSelected(new Set()) };
}

export type Recipients = ReturnType<typeof useRecipients>;
