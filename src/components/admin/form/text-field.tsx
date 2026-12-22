import type { HTMLInputTypeAttribute } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Props<Values extends FieldValues> = {
  control: Control<Values>;
  name: FieldPath<Values>;
  label: string;
  description?: string;
  placeholder?: string;
  /** Affiche le nombre de caractères */
  max?: number;
  /** Langue du texte saisi, pour le correcteur du navigateur */
  lang?: "fr" | "en";
  type?: Extract<HTMLInputTypeAttribute, "text" | "url" | "email" | "tel">;
  /** Clavier proposé sur téléphone ; celui du type par défaut */
  inputMode?: "text" | "url" | "email" | "tel" | "numeric";
  /** Plusieurs lignes : classe de hauteur, ex. « min-h-28 » */
  multiline?: string;
};

export function TextField<Values extends FieldValues>({
  control,
  name,
  label,
  description,
  placeholder,
  max,
  lang,
  type = "text",
  inputMode = type,
  multiline,
}: Props<Values>) {
  const id = `field-${name}`;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const length = String(field.value ?? "").length;
        const common = { ...field, id, lang, placeholder, "aria-invalid": fieldState.invalid };
        return (
          <Field data-invalid={fieldState.invalid} className="gap-2">
            <div className="flex items-center justify-between gap-3">
              <FieldLabel htmlFor={id} className="font-semibold">
                {label}
              </FieldLabel>
              {max !== undefined && (
                <span className={cn("text-xs tabular-nums text-muted-foreground", length > max && "text-destructive")}>
                  {length}/{max}
                </span>
              )}
            </div>
            {multiline ? (
              <Textarea {...common} className={cn("bg-background", multiline)} />
            ) : (
              <Input {...common} type={type} inputMode={inputMode} className="h-11 bg-background" />
            )}
            {description && <FieldDescription>{description}</FieldDescription>}
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}
