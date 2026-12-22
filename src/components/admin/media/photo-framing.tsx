"use client";

import Image from "next/image";
import { useState, type MouseEvent } from "react";

type Props = {
  src: string;
  /** Position CSS (object-position) : « 50% 30% » */
  value: string;
  onChange: (value: string) => void;
  /** Largeur ÷ hauteur de l'emplacement sur le site */
  ratio: number;
};

const toPercent = (part: number) => Math.round(Math.min(Math.max(part, 0), 1) * 100);

/** Montre la partie gardée d'une photo recadrée. Elle se déplace d'un clic, à la souris ou au clavier. */
export function PhotoFraming({ src, value, onChange, ratio }: Props) {
  /** Inconnu tant que la photo n'est pas chargée */
  const [loadedRatio, setLoadedRatio] = useState<number>();
  const photoRatio = loadedRatio ?? ratio;
  const [x, y] = value.split(" ").map((part) => Number.parseInt(part, 10));

  // Plus large que son emplacement, une photo est coupée sur les côtés ; sinon, en haut et en bas
  const wide = photoRatio > ratio;
  const kept = wide ? ratio / photoRatio : photoRatio / ratio;
  const whole = kept > 0.98;
  const start = ((wide ? x : y) / 100) * (1 - kept) * 100;

  const move = (percent: number) => onChange(wide ? `${percent}% ${y}%` : `${x}% ${percent}%`);

  /** Centre le cadre sur le point touché, sans sortir de la photo */
  function center(event: MouseEvent<HTMLElement>) {
    if (whole || event.target instanceof HTMLInputElement) return;
    const box = event.currentTarget.getBoundingClientRect();
    const point = wide ? (event.clientX - box.left) / box.width : (event.clientY - box.top) / box.height;
    move(toPercent((point - kept / 2) / (1 - kept)));
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="photo-framing" className="text-sm font-semibold">
        Cadrage
      </label>
      <div
        onClick={center}
        onPointerMove={(event) => event.pointerType === "mouse" && event.buttons === 1 && center(event)}
        className="relative cursor-pointer overflow-hidden rounded-xl bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
      >
        <Image
          src={src}
          alt=""
          width={1600}
          height={1200}
          sizes="18rem"
          draggable={false}
          onLoad={({ currentTarget }) => setLoadedRatio(currentTarget.naturalWidth / currentTarget.naturalHeight)}
          className="h-auto w-full select-none"
        />
        {!whole && (
          <span
            aria-hidden="true"
            style={
              wide
                ? { left: `${start}%`, width: `${kept * 100}%`, top: 0, bottom: 0 }
                : { top: `${start}%`, height: `${kept * 100}%`, left: 0, right: 0 }
            }
            className="pointer-events-none absolute rounded-lg border-2 border-white shadow-[0_0_0_100vmax_rgb(0_0_0/0.55)]"
          />
        )}
        <input
          id="photo-framing"
          type="range"
          disabled={whole}
          value={wide ? x : y}
          onChange={(event) => move(Number(event.target.value))}
          className="sr-only"
        />
      </div>
      <p className="text-sm text-muted-foreground">
        {loadedRatio && whole
          ? "Cette photo est affichée en entier."
          : "Touchez ce qui doit rester visible : la partie sombre est coupée."}
      </p>
    </div>
  );
}
