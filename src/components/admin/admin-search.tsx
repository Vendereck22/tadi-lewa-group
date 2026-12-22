"use client";

import { CornerDownLeft, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { adminNav } from "@/lib/admin/navigation";
import { cn, normalize } from "@/lib/utils";

const modules = adminNav.flatMap((group) => group.items.map((item) => ({ ...item, group: group.label })));

// TODO: chercher aussi dans les contenus (actualités, messages…).
export function AdminSearch() {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);

  const search = normalize(query.trim());
  const results = search
    ? modules.filter((item) => normalize(`${item.label} ${item.description} ${item.group ?? ""}`).includes(search))
    : [];
  const showList = open && search !== "";

  function go(href: string) {
    router.push(href);
    setQuery("");
    setOpen(false);
  }

  return (
    <div className="relative w-full max-w-xl">
      <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && results[highlight] ? `${listId}-${highlight}` : undefined}
        aria-label="Rechercher une section de l'admin"
        placeholder="Rechercher une section, un module…"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setHighlight(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setHighlight((value) => Math.min(value + 1, results.length - 1));
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setHighlight((value) => Math.max(value - 1, 0));
          } else if (event.key === "Enter" && results[highlight]) {
            event.preventDefault();
            go(results[highlight].href);
          } else if (event.key === "Escape") {
            setOpen(false);
          }
        }}
        className="h-11 rounded-xl bg-background pl-11 text-[15px] shadow-none"
      />

      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Sections trouvées"
          className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-xl border bg-popover p-1.5 shadow-lg"
        >
          {results.length === 0 ? (
            <li className="px-3 py-3 text-sm text-muted-foreground">Aucune section ne correspond à « {query.trim()} ».</li>
          ) : (
            results.map((item, index) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.href}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={index === highlight}
                  // mousedown : déclenché avant le blur qui referme la liste
                  onMouseDown={(event) => {
                    event.preventDefault();
                    go(item.href);
                  }}
                  onMouseEnter={() => setHighlight(index)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5",
                    index === highlight && "bg-secondary",
                  )}
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-brand">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{item.label}</span>
                    <span className="block truncate text-xs text-muted-foreground">{item.description}</span>
                  </span>
                  {index === highlight && <CornerDownLeft aria-hidden="true" className="size-4 text-muted-foreground" />}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
