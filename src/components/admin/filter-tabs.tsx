import Link from "next/link";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  tabs: { href: string; label: string; count?: number; active: boolean }[];
};

/** Onglets en liens : chaque filtre a sa propre adresse. */
export function FilterTabs({ label, tabs }: Props) {
  return (
    <nav aria-label={label} className="-mx-1 overflow-x-auto px-1">
      <ul className="flex w-max gap-1 rounded-lg bg-muted p-1">
        {tabs.map((tab) => (
          <li key={tab.label}>
            <Link
              href={tab.href}
              aria-current={tab.active ? "page" : undefined}
              className={cn(
                "block rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground hover:text-foreground",
                tab.active && "bg-background text-foreground shadow-sm dark:bg-input/60",
              )}
            >
              {tab.count === undefined ? tab.label : `${tab.label} (${tab.count})`}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
