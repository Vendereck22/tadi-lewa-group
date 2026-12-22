type InitialStat = { key: string; value: number; suffix?: string; labelFr: string; labelEn: string };

// Chiffres de départ, pour une base vide. Ensuite, ils se gèrent dans l'admin.
// À faire valider par l'entreprise : seul le nombre d'éditions est vérifié.
export const initialStats: InitialStat[] = [
  { key: "editions", value: 2, labelFr: "Éditions MADE IN CONGO", labelEn: "MADE IN CONGO editions" },
  { key: "exhibitors", value: 700, suffix: "+", labelFr: "Exposants accompagnés", labelEn: "Exhibitors supported" },
  { key: "speakers", value: 150, suffix: "+", labelFr: "Panélistes et intervenants", labelEn: "Panellists and speakers" },
  {
    key: "participants",
    value: 2000,
    suffix: "+",
    labelFr: "Participants à nos événements",
    labelEn: "Event participants",
  },
];
