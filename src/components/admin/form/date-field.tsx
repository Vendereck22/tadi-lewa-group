"use client";

import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { fr } from "react-day-picker/locale";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fromIsoDate, toIsoDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

const dayFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" });

type Props<Values extends FieldValues> = {
  control: Control<Values>;
  /** Champ AAAA-MM-JJ, vide tant que rien n'est choisi */
  name: FieldPath<Values>;
  label: string;
  /** Mois ouvert quand aucune date n'est choisie (AAAA-MM-JJ) */
  openAt?: string;
};

export function DateField<Values extends FieldValues>({ control, name, label, openAt }: Props<Values>) {
  const [open, setOpen] = useState(false);
  const id = `field-${name}`;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const month = field.value || openAt;
        return (
          <Field data-invalid={fieldState.invalid} className="gap-2">
            <FieldLabel htmlFor={id} className="font-semibold">
              {label}
            </FieldLabel>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  ref={field.ref}
                  id={id}
                  type="button"
                  variant="outline"
                  aria-invalid={fieldState.invalid}
                  className={cn("h-11 justify-between font-normal", !field.value && "text-muted-foreground")}
                >
                  {field.value ? dayFormat.format(fromIsoDate(field.value)) : "Choisir une date"}
                  <CalendarDays aria-hidden="true" className="text-muted-foreground" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                <Calendar
                  mode="single"
                  required
                  locale={fr}
                  selected={field.value ? fromIsoDate(field.value) : undefined}
                  defaultMonth={month ? fromIsoDate(month) : undefined}
                  onSelect={(date) => {
                    field.onChange(toIsoDate(date));
                    setOpen(false);
                  }}
                  autoFocus
                />
              </PopoverContent>
            </Popover>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}
