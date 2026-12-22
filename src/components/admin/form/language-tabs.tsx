import type { ReactNode } from "react";
import { FieldGroup } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const languages = [
  { value: "fr", label: "Français", suffix: "Fr" },
  { value: "en", label: "English", suffix: "En" },
] as const;

export type FormLanguage = (typeof languages)[number];
export type LanguageCode = FormLanguage["value"];

const hasErrors = (errors: object, suffix: string) => Object.keys(errors).some((name) => name.endsWith(suffix));

/** Langue à ouvrir pour voir les erreurs : l'autre, si la langue affichée n'en contient pas. */
export function languageWithErrors(current: LanguageCode, errors: object): LanguageCode {
  const other = current === "fr" ? "en" : "fr";
  const suffix = (code: LanguageCode) => (code === "fr" ? "Fr" : "En");
  return !hasErrors(errors, suffix(current)) && hasErrors(errors, suffix(other)) ? other : current;
}

type Props = {
  value: LanguageCode;
  onChange: (value: LanguageCode) => void;
  /** Erreurs du formulaire ; les champs traduits se terminent par Fr ou En */
  errors: object;
  children: (language: FormLanguage) => ReactNode;
};

export function LanguageTabs({ value, onChange, errors, children }: Props) {
  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as LanguageCode)}>
      <TabsList aria-label="Langue du contenu">
        {languages.map((language) => (
          <TabsTrigger key={language.value} value={language.value} className="gap-2">
            {language.label}
            {hasErrors(errors, language.suffix) && (
              <span className="size-2 rounded-full bg-destructive" aria-label="contient des erreurs" />
            )}
          </TabsTrigger>
        ))}
      </TabsList>
      {languages.map((language) => (
        <TabsContent key={language.value} value={language.value} forceMount className="mt-5 data-[state=inactive]:hidden">
          <FieldGroup className="gap-5">{children(language)}</FieldGroup>
        </TabsContent>
      ))}
    </Tabs>
  );
}
