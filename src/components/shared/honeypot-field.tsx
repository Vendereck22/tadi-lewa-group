import { useController, type Control, type FieldValues, type Path } from "react-hook-form";

type HoneypotFieldProps<T extends FieldValues> = { control: Control<T>; name: Path<T> };

// Champ piège : hors écran, hors tabulation, ignoré des lecteurs d'écran.
// useController et non register : avec le React Compiler, un champ « register »
// n'est plus suivi après form.reset().
export function HoneypotField<T extends FieldValues>({ control, name }: HoneypotFieldProps<T>) {
  const { field } = useController({ control, name });

  return (
    <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
      <label>
        Ne pas remplir ce champ
        <input type="text" tabIndex={-1} autoComplete="off" {...field} value={field.value ?? ""} />
      </label>
    </div>
  );
}
