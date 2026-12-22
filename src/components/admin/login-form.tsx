"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { login } from "@/lib/actions/admin-auth";
import { loginSchema, type LoginValues } from "@/lib/schemas/admin";

const inputClass = "h-12 rounded-md bg-background px-4 text-base text-foreground md:text-[15px]";

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    // En cas de succès, signIn() redirige côté serveur
    const result = await login(values, callbackUrl);
    if (result?.error) {
      toast.error(result.error);
      form.resetField("password");
      form.setFocus("password");
    }
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup className="gap-5">
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-2">
              <FieldLabel htmlFor="login-email" className="font-semibold">
                Adresse email
              </FieldLabel>
              <Input
                {...field}
                id="login-email"
                type="email"
                autoComplete="username"
                placeholder="nom@exemple.com"
                aria-invalid={fieldState.invalid}
                className={inputClass}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-2">
              <FieldLabel htmlFor="login-password" className="font-semibold">
                Mot de passe
              </FieldLabel>
              <div className="relative">
                <Input
                  {...field}
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  aria-invalid={fieldState.invalid}
                  className={`${inputClass} pr-12`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  aria-pressed={showPassword}
                  className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground"
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </Button>
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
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
            Connexion…
          </>
        ) : (
          <>
            <LogIn />
            Se connecter
          </>
        )}
      </Button>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Mot de passe oublié ? Contactez l&apos;administrateur du site.
      </p>
    </form>
  );
}
