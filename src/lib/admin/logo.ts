import "server-only";
import sharp, { type Sharp } from "sharp";
import type { LogoBackdrop, LogoStyle } from "@/lib/admin/partners";

// Préparation d'un logo de partenaire : marges coupées, fond clair retiré, version pour le mode sombre.
//
// - Le fond est retiré par « couleur vers transparence » : posé sur une page blanche, le logo reste
//   identique à l'original, bords adoucis compris.
// - Version sombre : les parties noires ou grises deviennent claires et les couleurs foncées sont
//   éclaircies (même teinte), pour rester lisibles sur le fond bleu nuit du site.
// - Un fond foncé, coloré ou irrégulier fait partie du logo : il n'est jamais retiré.

/** Trois fois la taille affichée, pour les écrans à haute densité */
const MAX_WIDTH = 480;
const MAX_HEIGHT = 240;

/** Écart de couleur sous lequel un pixel est considéré comme du fond (bruit de compression) */
const NOISE = 0.05;
/** Au-delà de cette opacité, le pixel devient plein (évite les aplats pastel trop pâles en sombre) */
const OPACITY = 0.7;

type Rgb = [number, number, number];
type Pixels = { data: Buffer; width: number; height: number };
/** Fichiers WebP ; `dark` : null si le même logo sert dans les deux modes */
export type LogoFiles = { light: Buffer; dark: Buffer | null };

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

function median(values: number[]) {
  return values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

/** Fond du logo, d'après les pixels du bord */
export function detectBackdrop({ data, width, height }: Pixels): { kind: LogoBackdrop; color: Rgb } {
  const border: number[] = [];
  const push = (x: number, y: number) => border.push((y * width + x) * 4);
  for (let x = 0; x < width; x++) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    push(0, y);
    push(width - 1, y);
  }

  const channel = (offset: number) => median(border.map((i) => data[i + offset]));
  const color: Rgb = [channel(0), channel(1), channel(2)];
  if (channel(3) < 128) return { kind: "aucun", color };

  const similar = border.filter(
    (i) => Math.hypot(data[i] - color[0], data[i + 1] - color[1], data[i + 2] - color[2]) < 30,
  ).length;
  const luminance = 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2];
  return { kind: luminance >= 200 && similar / border.length >= 0.6 ? "clair" : "plein", color };
}

/** Couleur vers transparence (méthode de GIMP) : retire la part de fond de chaque pixel */
export function removeBackdrop(data: Buffer, color: Rgb) {
  const out = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i += 4) {
    let alpha = 0;
    for (let c = 0; c < 3; c++) {
      const value = data[i + c];
      const ref = color[c];
      const a = value > ref ? (value - ref) / (255 - ref || 1) : value < ref ? (ref - value) / (ref || 1) : 0;
      alpha = Math.max(alpha, a);
    }
    if (alpha < NOISE) alpha = 0;
    // Pixels assez marqués rendus plus opaques ; la couleur est recalculée pour que
    // le rendu sur la couleur de fond d'origine reste exactement le même
    alpha = clamp(alpha / OPACITY);

    for (let c = 0; c < 3; c++) {
      out[i + c] = alpha > 0 ? Math.round(clamp(color[c] + (data[i + c] - color[c]) / alpha, 0, 255)) : 0;
    }
    out[i + 3] = Math.round(alpha * (data[i + 3] / 255) * 255);
  }
  return out;
}

function rgbToHsl(r: number, g: number, b: number): Rgb {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h / 6, s, l];
}

function hslToRgb(h: number, s: number, l: number): Rgb {
  if (s === 0) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue = (shift: number) => {
    const t = (h + shift + 1) % 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [hue(1 / 3), hue(0), hue(-1 / 3)];
}

/** Version pour le mode sombre : noirs et gris foncés inversés, couleurs foncées éclaircies */
export function lighten(data: Buffer) {
  const out = Buffer.from(data);
  for (let i = 0; i < out.length; i += 4) {
    if (out[i + 3] === 0) continue;
    const [r, g, b] = [out[i] / 255, out[i + 1] / 255, out[i + 2] / 255];
    const [h, s, l] = rgbToHsl(r, g, b);
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);

    // Gris et noirs : on inverse la clarté (le noir devient blanc)
    const neutral = l < 0.5 ? 1 - l : l;
    // Couleurs : les teintes foncées remontent juste assez pour être lisibles, la teinte est gardée
    const colored = l < 0.45 ? 0.45 + (0.45 - l) * 0.25 : l;
    // Mélange progressif selon l'intensité de la couleur
    const weight = clamp((chroma - 0.08) / 0.15);

    const rgb = hslToRgb(h, s, neutral * (1 - weight) + colored * weight);
    for (let c = 0; c < 3; c++) out[i + c] = Math.round(rgb[c] * 255);
  }
  return out;
}

async function toPixels(image: Sharp): Promise<Pixels> {
  const { data, info } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/** Prépare tous les affichages possibles d'un logo. */
export async function renderLogo(file: Buffer) {
  const small = await toPixels(sharp(file).autoOrient().resize(400, 400, { fit: "inside", withoutEnlargement: true }));
  const { kind, color } = detectBackdrop(small);

  let image = sharp(file).autoOrient().ensureAlpha();
  if (kind !== "plein") {
    const [r, g, b] = color;
    image = image.trim({ background: { r, g, b, alpha: kind === "aucun" ? 0 : 1 }, threshold: 15 });
  }
  const { data, width, height } = await toPixels(
    image.resize(MAX_WIDTH, MAX_HEIGHT, { fit: "inside", withoutEnlargement: true }),
  );
  const toWebp = (pixels: Buffer) =>
    sharp(pixels, { raw: { width, height, channels: 4 } }).webp({ quality: 90, alphaQuality: 100 }).toBuffer();

  const original = await toWebp(data);
  const versions: Partial<Record<LogoStyle, LogoFiles>> = {};
  if (kind !== "plein") {
    const cutout = kind === "clair" ? removeBackdrop(data, color) : data;
    const light = kind === "clair" ? await toWebp(cutout) : original;
    versions.adapte = { light, dark: await toWebp(lighten(cutout)) };
    if (kind === "clair") versions.detoure = { light, dark: null };
  }
  versions.original = { light: original, dark: null };
  return { backdrop: kind, versions };
}
