"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CalendarDays, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState, type HTMLInputAutoCompleteAttribute } from "react";
import { enUS, fr } from "react-day-picker/locale";
import { Controller, useForm, useWatch, type DefaultValues, type FieldError as FormError } from "react-hook-form";
import { toast } from "sonner";
import { HoneypotField } from "@/components/shared/honeypot-field";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { sendAppointment } from "@/lib/actions/contact";
import { appointmentId } from "@/lib/data/site";
import { toIsoDate } from "@/lib/dates";
import {
  contactProfiles,
  contactSchema,
  contactSubjects,
  exhibitorNameMax,
  partnershipTypes,
  type ContactValues,
} from "@/lib/schemas/contact";
import { cn } from "@/lib/utils";

// Aucune rubrique cochée d'avance : un oubli classerait la personne dans la mauvaise liste.
// Champs des trois rubriques réunis : contactSchema ne garde que ceux de la rubrique choisie.
const defaultValues = {
  profil: undefined,
  nom: "",
  postnom: "",
  prenom: "",
  entreprise: "",
  telephone: "",
  email: "",
  date: undefined,
  objet: "rendez-vous",
  partenariat: "",
  message: "",
} as DefaultValues<ContactValues>;

type TextField = {
  name: "nom" | "postnom" | "prenom" | "entreprise" | "telephone" | "email";
  /** Clé de traduction ; l'exemple affiché est « form.<label>Placeholder », sauf pour le téléphone */
  label: "name" | "lastName" | "postName" | "firstName" | "company" | "organization" | "phone" | "email";
  autoComplete: HTMLInputAutoCompleteAttribute;
  type?: "tel" | "email";
  max?: number;
  optional?: boolean;
  /** Sur toute la largeur */
  wide?: boolean;
};

const exhibitorFields: TextField[] = [
  { name: "nom", label: "lastName", autoComplete: "family-name", max: exhibitorNameMax },
  { name: "postnom", label: "postName", autoComplete: "additional-name", max: exhibitorNameMax, optional: true },
  { name: "prenom", label: "firstName", autoComplete: "given-name", max: exhibitorNameMax },
  { name: "telephone", label: "phone", autoComplete: "tel", type: "tel" },
  { name: "entreprise", label: "company", autoComplete: "organization", max: 100 },
  { name: "email", label: "email", autoComplete: "email", type: "email" },
];

const visitorFields: TextField[] = [
  { name: "nom", label: "name", autoComplete: "name" },
  { name: "telephone", label: "phone", autoComplete: "tel", type: "tel" },
  { name: "email", label: "email", autoComplete: "email", type: "email" },
];

const partnerFields: TextField[] = [
  { name: "entreprise", label: "organization", autoComplete: "organization", max: 100, wide: true },
  { name: "nom", label: "name", autoComplete: "name" },
  { name: "telephone", label: "phone", autoComplete: "tel", type: "tel" },
  { name: "email", label: "email", autoComplete: "email", type: "email", wide: true },
];

// Tant qu'aucune rubrique n'est choisie, le formulaire montre les champs de « Autre »
const textFields = { exposant: exhibitorFields, partenaire: partnerFields, autre: visitorFields };

const sentTexts = { exposant: "exhibitorSentText", partenaire: "messageSentText", autre: "requestSentText" } as const;

const inputClass = "h-12 rounded-md bg-background px-4 text-base text-foreground md:text-[15px]";

export function AppointmentForm() {
  const t = useTranslations("form");
  const tc = useTranslations("common");
  const tp = useTranslations("contactPage");
  const locale = useLocale();
  const dateFormatter = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", {
    dateStyle: "full",
  });
  const [calendarOpen, setCalendarOpen] = useState(false);
  const form = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues,
  });
  const profile = useWatch({ control: form.control, name: "profil" }) ?? "autre";
  const choice =
    profile === "partenaire"
      ? { name: "partenariat" as const, label: "partnership", options: partnershipTypes }
      : { name: "objet" as const, label: "subject", options: contactSubjects };

  const errors = (error?: FormError) =>
    error?.message ? [{ message: t(`errors.${error.message}`) }] : undefined;

  async function onSubmit(values: ContactValues) {
    const result = await sendAppointment(
      values.profil === "autre" ? { ...values, date: values.date && toIsoDate(values.date) } : values,
    );
    if (result.ok) {
      toast.success(t("requestSent"), {
        description: t(sentTexts[values.profil]),
      });
      form.reset(defaultValues);
    } else {
      toast.error(t(`errors.${result.error}`));
    }
  }

  return (
    <Card
      id={appointmentId}
      className="scroll-mt-28 gap-0 rounded-3xl p-6 shadow-none md:p-7"
    >
      <h2 className="text-2xl font-bold md:text-3xl">{tp("formTitle")}</h2>
      <p className="mt-2 text-muted-foreground">{tp("formIntro")}</p>

      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="mt-7">
        <HoneypotField control={form.control} name="website" />
        <FieldGroup className="gap-5">
          <Controller
            name="profil"
            control={form.control}
            render={({ field, fieldState }) => (
              <FieldSet data-invalid={fieldState.invalid} className="gap-3">
                <FieldLegend variant="label" className="mb-3 font-semibold">
                  {t("profile")}
                </FieldLegend>
                <RadioGroup
                  name={field.name}
                  value={field.value ?? ""}
                  onValueChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                  className="grid gap-3 sm:grid-cols-3"
                >
                  {contactProfiles.map((value, index) => (
                    <FieldLabel
                      key={value}
                      htmlFor={`profil-${value}`}
                      className={cn(
                        "h-11 w-full cursor-pointer items-center gap-2.5 rounded-full border bg-background px-4 font-medium",
                        field.value === value && "border-primary bg-secondary",
                      )}
                    >
                      <RadioGroupItem
                        ref={index === 0 ? field.ref : undefined}
                        id={`profil-${value}`}
                        value={value}
                        aria-invalid={fieldState.invalid}
                      />
                      {t(`profiles.${value}`)}
                    </FieldLabel>
                  ))}
                </RadioGroup>
                {fieldState.invalid && <FieldError errors={errors(fieldState.error)} />}
              </FieldSet>
            )}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            {textFields[profile].map(
              ({ name, label, autoComplete, type, max, optional, wide }) => (
                <Controller
                  key={name}
                  name={name}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid} className={cn("gap-2", wide && "sm:col-span-2")}>
                      <FieldLabel htmlFor={`rdv-${name}`} className="gap-1.5 font-semibold">
                        {t(label)}
                        {optional && <span className="font-normal text-muted-foreground">({t("optional")})</span>}
                      </FieldLabel>
                      <Input
                        {...field}
                        id={`rdv-${name}`}
                        type={type}
                        autoComplete={autoComplete}
                        maxLength={max}
                        placeholder={label === "phone" ? "+243 …" : t(`${label}Placeholder`)}
                        aria-invalid={fieldState.invalid}
                        className={inputClass}
                      />
                      {fieldState.invalid && <FieldError errors={errors(fieldState.error)} />}
                    </Field>
                  )}
                />
              ),
            )}
            {profile === "autre" && (
              <Controller
                name="date"
                control={form.control}
                render={({ field }) => (
                  <Field className="gap-2">
                    <FieldLabel htmlFor="rdv-date" className="font-semibold">
                      {t("date")}
                    </FieldLabel>
                    <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          id="rdv-date"
                          type="button"
                          variant="outline"
                          className={cn(
                            inputClass,
                            "w-full justify-between rounded-md border-input font-normal shadow-none hover:bg-background has-[>svg]:px-4",
                            !field.value && "text-muted-foreground",
                          )}
                        >
                          <span className="truncate">
                            {field.value ? dateFormatter.format(field.value) : t("datePlaceholder")}
                          </span>
                          <CalendarDays aria-hidden="true" className="text-muted-foreground" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                        <Calendar
                          mode="single"
                          locale={locale === "en" ? enUS : fr}
                          selected={field.value}
                          onSelect={(date) => {
                            field.onChange(date);
                            setCalendarOpen(false);
                          }}
                          disabled={[{ before: new Date() }, { dayOfWeek: [0] }]}
                          autoFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </Field>
                )}
              />
            )}
          </div>

          <Controller
            key={choice.name}
            name={choice.name}
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="gap-2">
                <FieldLabel htmlFor={`rdv-${choice.name}`} className="font-semibold">
                  {t(choice.label)}
                </FieldLabel>
                <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    id={`rdv-${choice.name}`}
                    aria-invalid={fieldState.invalid}
                    className={`w-full data-[size=default]:h-12 ${inputClass}`}
                  >
                    <SelectValue placeholder={t(`${choice.label}Placeholder`)} />
                  </SelectTrigger>
                  <SelectContent>
                    {choice.options.map((option) => (
                      <SelectItem key={option} value={option}>
                        {t(`subjects.${option}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && <FieldError errors={errors(fieldState.error)} />}
              </Field>
            )}
          />

          <Controller
            name="message"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="gap-2">
                <FieldLabel htmlFor="rdv-message" className="font-semibold">
                  {t("message")}
                </FieldLabel>
                <Textarea
                  {...field}
                  id="rdv-message"
                  placeholder={t("messagePlaceholder")}
                  aria-invalid={fieldState.invalid}
                  className="min-h-32 rounded-md bg-background px-4 py-3 text-base text-foreground md:text-[15px]"
                />
                {fieldState.invalid && <FieldError errors={errors(fieldState.error)} />}
              </Field>
            )}
          />
        </FieldGroup>

        <Button
          type="submit"
          size="xl"
          disabled={form.formState.isSubmitting}
          className="mt-7 w-full font-semibold"
        >
          {form.formState.isSubmitting ? (
            <>
              <Loader2 className="animate-spin" />
              {tc("sending")}
            </>
          ) : (
            <>
              {t("sendRequest")}
              <ArrowRight />
            </>
          )}
        </Button>
      </form>
    </Card>
  );
}
