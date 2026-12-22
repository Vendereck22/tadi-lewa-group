export const moveDirections = ["haut", "bas", "debut", "fin"] as const;
export type MoveDirection = (typeof moveDirections)[number];

/** Nouvel ordre après le déplacement d'un élément ; null s'il n'est plus dans la liste. */
export function moveInList(ids: string[], id: string, direction: MoveDirection) {
  const from = ids.indexOf(id);
  if (from < 0) return null;
  const last = ids.length - 1;
  const to = { haut: Math.max(from - 1, 0), bas: Math.min(from + 1, last), debut: 0, fin: last }[direction];
  const moved = ids.filter((other) => other !== id);
  moved.splice(to, 0, id);
  return moved;
}
