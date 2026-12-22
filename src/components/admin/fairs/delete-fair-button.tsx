"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { Button } from "@/components/ui/button";
import { fairsPath, type FairPlan } from "@/lib/admin/fairs";
import type { AdminActionResult } from "@/lib/admin/run-action";

type Props = {
  fair: Pick<FairPlan, "id" | "name">;
  onDelete: (id: string) => Promise<AdminActionResult>;
};

export function DeleteFairButton({ fair, onDelete }: Props) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      const result = await onDelete(fair.id);
      setConfirming(false);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success("Foire supprimée", { description: fair.name });
      router.push(fairsPath);
    });
  }

  return (
    <>
      <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setConfirming(true)}>
        <Trash2 /> Supprimer
      </Button>
      <DeleteDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Supprimer cette foire ?"
        text={`« ${fair.name} », les numéros de table donnés et les arrivées notées seront effacés. Les exposants restent dans la liste Exposants. Cette action est définitive.`}
        pending={pending}
        onConfirm={confirm}
      />
    </>
  );
}
