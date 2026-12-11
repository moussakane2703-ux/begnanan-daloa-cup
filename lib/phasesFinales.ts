// Tableau des phases finales (des 8es à la finale), validé par le comité le 17/11/2026.
// Dates mises à jour le 11/12/2026 : un seul match par jour à 16 h, finale le dimanche 3 janvier 2027.
// Les 2 premiers de chaque poule sont qualifiés ; un 1er et un 2e d'une même poule ne peuvent se retrouver qu'en finale.

export interface RencontreFinale {
  code: string;
  date: string;
  equipes: [string, string];
}

/** Moitié gauche du tableau (mène à la demie 1). */
export const COTE_GAUCHE = {
  huitiemes: [
    { code: "8e 1", date: "Mer. 16/12 · 16 h", equipes: ["1er A", "2e B"] },
    { code: "8e 3", date: "Ven. 18/12 · 16 h", equipes: ["1er C", "2e D"] },
    { code: "8e 5", date: "Dim. 20/12 · 16 h", equipes: ["1er E", "2e F"] },
    { code: "8e 7", date: "Mar. 22/12 · 16 h", equipes: ["1er G", "2e H"] },
  ],
  quarts: [
    { code: "Quart 1", date: "Jeu. 24/12 · 16 h", equipes: ["Vainq. 8e 1", "Vainq. 8e 3"] },
    { code: "Quart 3", date: "Sam. 26/12 · 16 h", equipes: ["Vainq. 8e 5", "Vainq. 8e 7"] },
  ],
  demie: { code: "Demie 1", date: "Mar. 29/12 · 16 h", equipes: ["Vainq. quart 1", "Vainq. quart 3"] },
} satisfies Record<string, RencontreFinale[] | RencontreFinale>;

/** Moitié droite du tableau (mène à la demie 2). */
export const COTE_DROIT = {
  huitiemes: [
    { code: "8e 2", date: "Jeu. 17/12 · 16 h", equipes: ["1er B", "2e A"] },
    { code: "8e 4", date: "Sam. 19/12 · 16 h", equipes: ["1er D", "2e C"] },
    { code: "8e 6", date: "Lun. 21/12 · 16 h", equipes: ["1er F", "2e E"] },
    { code: "8e 8", date: "Mer. 23/12 · 16 h", equipes: ["1er H", "2e G"] },
  ],
  quarts: [
    { code: "Quart 2", date: "Ven. 25/12 · 16 h", equipes: ["Vainq. 8e 2", "Vainq. 8e 4"] },
    { code: "Quart 4", date: "Dim. 27/12 · 16 h", equipes: ["Vainq. 8e 6", "Vainq. 8e 8"] },
  ],
  demie: { code: "Demie 2", date: "Mer. 30/12 · 16 h", equipes: ["Vainq. quart 2", "Vainq. quart 4"] },
} satisfies Record<string, RencontreFinale[] | RencontreFinale>;

/**
 * Équipes déjà sûres de leur place (mise à jour à la main au fil des poules).
 * Une place absente de la liste reste affichée « 1er X » / « 2e X ».
 * Au 11/12/2026 : poules A, B, C et D terminées (D : Sissoko devant Albiceleste à la confrontation directe). Team Gboguhé est qualifié en poule F
 * mais son rang (1er ou 2e) ne sera connu que le 13/12, donc il n'est pas encore placé.
 */
export const QUALIFIES: Record<string, string> = {
  "1er A": "Soweto MC",
  "2e A": "Orly MC",
  "1er B": "Abattoire FC",
  "2e B": "Super Junior d'Huberson",
  "1er C": "Shangaï FC",
  "2e C": "J.U.D MC",
  "1er D": "Phéno Star",
  "2e D": "FC Sissoko",
};

export const FINALE: RencontreFinale = { code: "Finale", date: "Dim. 3 janvier 2027 · 16 h", equipes: ["Vainq. demie 1", "Vainq. demie 2"] };
