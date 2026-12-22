import Image from "next/image";
import { cn } from "@/lib/utils";

type Props = {
  logo: string;
  /** Version pour le mode sombre ; vide : le même logo dans les deux modes */
  logoDark?: string | null;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
  loading?: "eager" | "lazy";
  className?: string;
};

/** Logo de partenaire, dans la version qui convient au mode clair ou sombre */
export function LogoImage({ logo, logoDark, alt, className, ...common }: Props) {
  if (!logoDark) return <Image src={logo} alt={alt} {...common} className={className} />;

  return (
    <>
      <Image src={logo} alt={alt} {...common} className={cn(className, "dark:hidden")} />
      <Image src={logoDark} alt={alt} {...common} className={cn(className, "hidden dark:block")} />
    </>
  );
}
