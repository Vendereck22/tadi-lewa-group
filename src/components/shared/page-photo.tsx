import Image, { type ImageProps } from "next/image";
import type { PagePhoto as Photo } from "@/lib/data/page-photos";
import { cn } from "@/lib/utils";

type Props = Omit<ImageProps, "src" | "alt" | "fill" | "style"> & { photo: Photo };

/** Photo d'un emplacement du site : remplit son cadre, avec le cadrage choisi dans l'admin. */
export function PagePhoto({ photo, className, ...props }: Props) {
  return (
    <Image
      {...props}
      src={photo.src}
      alt={photo.alt}
      fill
      style={{ objectPosition: photo.position }}
      className={cn("object-cover", className)}
    />
  );
}
