// Libellés traduits : clé « team.poles.<pôle> »
export const teamPoles = ["direction", "programmes", "evenements", "communication"] as const;

export type TeamPole = (typeof teamPoles)[number];

/** Membre de l'équipe, dans la langue de la page (géré dans l'admin) */
export type TeamMember = {
  id: string;
  pole: TeamPole;
  name: string;
  role: string;
  bio: string;
  photo: string | null;
  linkedin: string | null;
  email: string | null;
};

export type Founder = Pick<TeamMember, "name" | "role" | "photo"> & { message: string };
