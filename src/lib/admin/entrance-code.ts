/** Code court, facile à dicter et à recopier. Le code d'un badge est plus long : on ne peut pas les confondre. */
export const ACCESS_CODE_LENGTH = 6;

/** « K7M49Q » → « K7M-49Q » */
export const formatAccessCode = (code: string) => `${code.slice(0, 3)}-${code.slice(3)}`;

/** Code saisi (minuscules, tiret ou espaces acceptés) ; null si ce n'en est pas un */
export function readAccessCode(text: string) {
  const code = text.toUpperCase().replace(/[\s-]/g, "");
  return code.length === ACCESS_CODE_LENGTH && /^[2-9A-Z]+$/.test(code) ? code : null;
}

export type EntranceCodeInfo = {
  code: string;
  /** Millisecondes */
  expiresAt: number;
  /** Heure du serveur à l'affichage de la page, départ du compte à rebours */
  now: number;
  /** « vendredi 25 décembre à 10:12 », heure de Kinshasa */
  until: string;
  createdBy: string;
};
