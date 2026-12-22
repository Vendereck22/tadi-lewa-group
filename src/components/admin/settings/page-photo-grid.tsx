import Image from "next/image";
import Link from "next/link";
import { pagePhotoGroups, pagePhotoHref, pagePhotoInfo, type PagePhotoFormValues } from "@/lib/admin/page-photos";
import type { PagePhotoKey } from "@/lib/data/page-photos";

export function PagePhotoGrid({ photos }: { photos: Record<PagePhotoKey, PagePhotoFormValues> }) {
  return (
    <div className="flex flex-col gap-10">
      {pagePhotoGroups.map(({ page, keys }) => (
        <section key={page} aria-label={`Page ${page}`}>
          <h2 className="text-xl font-bold">{page}</h2>
          <ul className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {keys.map((key) => (
              <li key={key}>
                <Link
                  href={pagePhotoHref(key)}
                  className="group block h-full overflow-hidden rounded-2xl bg-card shadow-card outline-none focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-secondary/60"
                >
                  <span className="relative block aspect-[4/3] bg-muted">
                    <Image
                      src={photos[key].photo}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 260px, (min-width: 768px) 30vw, 50vw"
                      style={{ objectPosition: photos[key].position }}
                      className="object-cover"
                    />
                  </span>
                  <span className="block p-4 text-sm font-semibold group-hover:text-brand">
                    <span className="sr-only">Changer la photo : </span>
                    {pagePhotoInfo[key].label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
