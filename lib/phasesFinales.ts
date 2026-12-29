// Tableau des phases finales (des 8es à la finale), validé par le comité le 17/11/2026.
// Dates mises à jour le 11/12/2026 : un seul match par jour à 16 h, 8es à partir du mardi 15 décembre,
// finale le dimanche 3 janvier 2027.
// Reprise après la pause (deuil) mise à jour le 28/12/2026 : reprise le lundi 28 décembre, deux matchs le mardi 29
// (8e 7 à 15 h 30 puis quart 1 à 16 h 30), aucun match le jeudi 31 décembre, finale le dimanche 10 janvier 2027.
// Les 2 premiers de chaque poule sont qualifiés ; un 1er et un 2e d'une même poule ne peuvent se retrouver qu'en finale.

export interface RencontreFinale {
  code: string;
  date: string;
  equipes: [string, string];
}

/** Moitié gauche du tableau (mène à la demie 1). */
export const COTE_GAUCHE = {
  huitiemes: [
    { code: "8e 1", date: "Mar. 15/12 · 16 h", equipes: ["1er A", "2e B"] },
    { code: "8e 3", date: "Jeu. 17/12 · 16 h", equipes: ["1er C", "2e D"] },
    { code: "8e 5", date: "Sam. 19/12 · 16 h", equipes: ["1er E", "2e F"] },
    { code: "8e 7", date: "Mar. 29/12 · 15 h 30", equipes: ["1er G", "2e H"] },
  ],
  quarts: [
    { code: "Quart 1", date: "Mar. 29/12 · 16 h 30", equipes: ["Vainq. 8e 1", "Vainq. 8e 3"] },
    { code: "Quart 3", date: "Ven. 1/01 · 16 h", equipes: ["Vainq. 8e 5", "Vainq. 8e 7"] },
  ],
  demie: { code: "Demie 1", date: "Dim. 3/01 · 16 h", equipes: ["Vainq. quart 1", "Vainq. quart 3"] },
} satisfies Record<string, RencontreFinale[] | RencontreFinale>;

/** Moitié droite du tableau (mène à la demie 2). */
export const COTE_DROIT = {
  huitiemes: [
    { code: "8e 2", date: "Mer. 16/12 · 16 h", equipes: ["1er B", "2e A"] },
    { code: "8e 4", date: "Ven. 18/12 · 16 h", equipes: ["1er D", "2e C"] },
    { code: "8e 6", date: "Dim. 20/12 · 16 h", equipes: ["1er F", "2e E"] },
    { code: "8e 8", date: "Lun. 28/12 · 16 h", equipes: ["1er H", "2e G"] },
  ],
  quarts: [
    { code: "Quart 2", date: "Mer. 30/12 · 16 h", equipes: ["Vainq. 8e 2", "Vainq. 8e 4"] },
    { code: "Quart 4", date: "Sam. 2/01 · 16 h", equipes: ["Vainq. 8e 6", "Vainq. 8e 8"] },
  ],
  demie: { code: "Demie 2", date: "Lun. 4/01 · 16 h", equipes: ["Vainq. quart 2", "Vainq. quart 4"] },
} satisfies Record<string, RencontreFinale[] | RencontreFinale>;

/**
 * Équipes déjà sûres de leur place (mise à jour à la main au fil des poules), avec leur logo dans /public/clubs.
 * Une place absente de la liste reste affichée « 1er X » / « 2e X » (ou « Vainq. 8e N »).
 * Au 14/12/2026 : toutes les poules sont terminées (D : Sissoko devant Albiceleste à la confrontation directe ;
 * E : Révolution devant Hafia au goal-average ; F : Milito Orly devant Dakota au goal-average ;
 * H : Dream Team FC, FC Barça et Cissoko Renaissance à 6 pts, départagés au goal-average général (+4, +1, 0),
 * le forfait Dream Team–Cissoko ne comptant pas dans la différence de buts).
 */
export const QUALIFIES: Record<string, { nom: string; logo: string }> = {
  "1er A": { nom: "Soweto MC", logo: "/clubs/soweto-mc.webp" },
  "2e A": { nom: "Orly MC", logo: "/clubs/orly-mc.webp" },
  "1er B": { nom: "Abattoire FC", logo: "/clubs/abattoire-fc.webp" },
  "2e B": { nom: "Super Junior d'Huberson", logo: "/clubs/super-junior-huberson.webp" },
  "1er C": { nom: "Shangaï FC", logo: "/clubs/shangai-fc.webp" },
  "2e C": { nom: "J.U.D MC", logo: "/clubs/j-u-d-mc.webp" },
  "1er D": { nom: "Phéno Star", logo: "/clubs/pheno-star.webp" },
  "2e D": { nom: "FC Sissoko", logo: "/clubs/fc-sissoko.webp" },
  "1er E": { nom: "FC Phénix", logo: "/clubs/fc-phenix.webp" },
  "2e E": { nom: "FC Révolution", logo: "/clubs/fc-revolution.webp" },
  "1er F": { nom: "Team Gboguhé", logo: "/clubs/stamafo-gboguhe-fc.webp" },
  "2e F": { nom: "FC Milito Orly", logo: "/clubs/fc-milito-orly.webp" },
  "1er G": { nom: "Ségou", logo: "/clubs/segou.webp" },
  "2e G": { nom: "Texas MC", logo: "/clubs/texas-mc.webp" },
  "1er H": { nom: "Dream Team FC", logo: "/clubs/dream-team-fc.webp" },
  "2e H": { nom: "FC Barça", logo: "/clubs/fc-barca.webp" },
  // Vainqueurs des huitièmes, placés à la main en quart de finale.
  "Vainq. 8e 1": { nom: "Soweto MC", logo: "/clubs/soweto-mc.webp" }, // 1-0 contre Super Junior d'Huberson (15/12)
  "Vainq. 8e 2": { nom: "Abattoire FC", logo: "/clubs/abattoire-fc.webp" }, // 0-0, 2-1 aux tirs au but contre Orly MC (16/12)
  "Vainq. 8e 3": { nom: "Shangaï FC", logo: "/clubs/shangai-fc.webp" }, // 0-0, 2-0 aux tirs au but contre FC Sissoko (17/12)
  "Vainq. 8e 4": { nom: "J.U.D MC", logo: "/clubs/j-u-d-mc.webp" }, // 1-0 contre Phéno Star, but de Mr Le Ministre (18/12)
  "Vainq. 8e 5": { nom: "FC Milito Orly", logo: "/clubs/fc-milito-orly.webp" }, // 0-0, 2-1 aux tirs au but contre FC Phénix (19/12)
  "Vainq. 8e 6": { nom: "FC Révolution", logo: "/clubs/fc-revolution.webp" }, // 1-0 contre Team Gboguhé (20/12)
  "Vainq. 8e 8": { nom: "Dream Team FC", logo: "/clubs/dream-team-fc.webp" }, // 2-0 contre Texas MC, buts de Bakary et Kessié (28/12)
};

export const FINALE: RencontreFinale = { code: "Finale", date: "Dim. 10 janvier 2027 · 16 h", equipes: ["Vainq. demie 1", "Vainq. demie 2"] };
