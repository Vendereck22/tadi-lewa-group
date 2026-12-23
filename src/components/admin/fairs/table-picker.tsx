type Props = { numbers: number[]; disabled: boolean; onPick: (number: number) => void };

/** Numéros des tables libres : un clic donne la table */
export function TablePicker({ numbers, disabled, onPick }: Props) {
  if (numbers.length === 0) return <p className="text-sm text-muted-foreground">Toutes les tables sont données.</p>;
  return (
    <ul className="-m-1 grid max-h-72 grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-2 overflow-y-auto p-1">
      {numbers.map((number) => (
        <li key={number}>
          <button
            type="button"
            disabled={disabled}
            aria-label={`Table ${number}`}
            onClick={() => onPick(number)}
            className="h-11 w-full rounded-lg bg-secondary font-semibold text-secondary-foreground tabular-nums outline-none hover:bg-brand hover:text-white focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50"
          >
            {number}
          </button>
        </li>
      ))}
    </ul>
  );
}
