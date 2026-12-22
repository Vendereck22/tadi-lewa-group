/** Jour choisi dans le calendrier (heure locale) → AAAA-MM-JJ */
export function toIsoDate(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** AAAA-MM-JJ → jour du calendrier (heure locale) */
export function fromIsoDate(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d);
}
