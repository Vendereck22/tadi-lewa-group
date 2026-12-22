"use client";

import { ImageIcon, Loader2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { PhotoDropzone } from "@/components/admin/media/photo-dropzone";
import { usePhotoUpload } from "@/components/admin/media/use-photo-upload";
import { FieldError } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { UploadActions } from "@/lib/admin/media";
import {
  logoStyles,
  logoStyleTexts,
  type LogoPreview,
  type LogoPreviewResult,
  type LogoStyle,
  type PartnerFormValues,
} from "@/lib/admin/partners";
import { cn } from "@/lib/utils";

type NewLogo = PartnerFormValues["newLogo"];

type Props = {
  value: NewLogo;
  onChange: (value: NewLogo) => void;
  /** Logo déjà enregistré */
  current?: { light: string; dark: string };
  /** Nom écrit à côté du logo, s'il est affiché */
  name: string;
  nameColor: string;
  uploadActions: UploadActions;
  onPreview: (src: string) => Promise<LogoPreviewResult>;
  /** Envoi ou préparation du logo en cours */
  onBusyChange: (busy: boolean) => void;
  error?: { message?: string };
};

const backdropTexts: Record<LogoPreview["backdrop"], string> = {
  aucun: "Ce logo est déjà sans fond.",
  clair: "Le fond clair de ce logo a été repéré : il peut être retiré.",
  plein: "Le fond de ce logo est foncé ou coloré : il en fait partie et reste affiché.",
};

export function LogoField({
  value,
  onChange,
  current,
  name,
  nameColor,
  uploadActions,
  onPreview,
  onBusyChange,
  error,
}: Props) {
  const [preview, setPreview] = useState<LogoPreview | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const { uploads, busy, add } = usePhotoUpload(uploadActions, prepare);

  async function prepare(src: string) {
    setPreparing(true);
    const result = await onPreview(src).catch(() => null);
    setPreparing(false);
    if (!result?.ok) {
      setPreviewError(result?.error ?? "Connexion interrompue. Réessayez.");
      return;
    }
    const style = logoStyles.find((entry) => result.preview.versions[entry]);
    if (!style) return;
    setPreview(result.preview);
    onChange({ src, style });
  }

  async function send(files: File[]) {
    setPreviewError("");
    onBusyChange(true);
    await add(files);
    onBusyChange(false);
  }

  const styles = logoStyles.filter((style) => preview?.versions[style]);
  const shown = (value && preview?.versions[value.style]) ?? current;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-3 sm:grid-cols-2">
        {(["light", "dark"] as const).map((mode) => (
          <figure
            key={mode}
            className={cn("rounded-xl px-4 pt-3 pb-6 ring-1 ring-border", mode === "dark" ? "dark bg-background" : "bg-white")}
          >
            <figcaption className={cn("text-xs", mode === "dark" ? "text-white/70" : "text-slate-600")}>
              {mode === "dark" ? "Mode sombre" : "Mode clair"}
            </figcaption>
            <div className="mt-3 flex h-20 items-center justify-center gap-2.5">
              {shown ? (
                <Image src={shown[mode]} alt="" width={240} height={80} className="h-full w-auto max-w-full min-w-0 object-contain" />
              ) : (
                <ImageIcon aria-hidden="true" className={cn("size-8", mode === "dark" ? "text-white/40" : "text-slate-400")} />
              )}
              {nameColor && (
                <span
                  style={mode === "light" ? { color: nameColor } : undefined}
                  className={cn("font-heading text-lg font-extrabold tracking-tight", mode === "dark" && "text-white")}
                >
                  {name || "Nom"}
                </span>
              )}
            </div>
          </figure>
        ))}
      </div>

      {preview && value && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">{backdropTexts[preview.backdrop]}</p>
          {styles.length > 1 && (
            <RadioGroup
              aria-label="Affichage du logo"
              value={value.style}
              onValueChange={(style) => onChange({ ...value, style: style as LogoStyle })}
              className="gap-2"
            >
              {styles.map((style) => (
                <Label
                  key={style}
                  htmlFor={`logo-style-${style}`}
                  className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 font-normal has-[[data-state=checked]]:border-brand has-[[data-state=checked]]:bg-secondary"
                >
                  <RadioGroupItem id={`logo-style-${style}`} value={style} className="mt-0.5" />
                  <span className="flex flex-col gap-0.5">
                    <span className="font-semibold">{logoStyleTexts[style].label}</span>
                    <span className="text-xs text-muted-foreground">{logoStyleTexts[style].hint}</span>
                  </span>
                </Label>
              ))}
            </RadioGroup>
          )}
        </div>
      )}

      <PhotoDropzone
        single
        uploads={uploads}
        busy={busy || preparing}
        onFiles={send}
        label={shown ? "Remplacer le logo" : "Envoyer le logo"}
        hint="PNG, JPG ou WebP. Un PNG sans fond donne le meilleur résultat."
      />
      <div aria-live="polite">
        {preparing && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 aria-hidden="true" className="size-4 animate-spin" /> Préparation du logo…
          </p>
        )}
        {previewError && <FieldError>{previewError}</FieldError>}
        {error && !previewError && <FieldError errors={[error]} />}
      </div>
    </div>
  );
}
