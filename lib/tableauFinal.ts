// Remplissage automatique du tableau des phases finales à partir des matchs en base.
// Chaque match éliminatoire porte sa place (« 8e 1 », « Quart 3 », « Demie 2 », « Finale ») dans la colonne
// matchs.tableau ; la base crée elle-même la rencontre suivante (migration 0022). Ici on affiche aussi le
// vainqueur déjà connu d'un côté quand l'autre match n'est pas encore joué (« Soweto MC – Vainq. 8e 3 »).
import type { Match } from "./types.ts";

type MatchTableau = Pick<
  Match,
  "phase" | "date_heure" | "statut" | "club_domicile" | "club_exterieur" | "buts_domicile" | "buts_exterieur" | "tab_domicile" | "tab_exterieur" | "forfait"
> & { tableau?: string | null };

/** Club vainqueur d'un match terminé : l'adversaire du forfait, sinon le meilleur score, sinon les tirs au but. */
export function vainqueur(m: MatchTableau): string | null {
  if (m.statut !== "terminé") return null;
  if (m.forfait === "domicile") return m.club_exterieur;
  if (m.forfait === "exterieur") return m.club_domicile;
  const [a, b] = [m.buts_domicile, m.buts_exterieur];
  if (a == null || b == null) return null;
  if (a !== b) return a > b ? m.club_domicile : m.club_exterieur;
  const [ta, tb] = [m.tab_domicile, m.tab_exterieur];
  if (ta == null || tb == null || ta === tb) return null;
  return ta > tb ? m.club_domicile : m.club_exterieur;
}

/** Place du match dans le tableau ; les 8es d'avant la migration 0022 se reconnaissent à leur date (8e 1 le 15/12…). */
export function codeTableau(m: MatchTableau): string | null {
  if (m.tableau) return m.tableau;
  if (m.phase !== "Huitièmes") return null;
  const d = new Date(m.date_heure);
  const n = d.getUTCDate() - 14;
  return d.getUTCFullYear() === 2026 && d.getUTCMonth() === 11 && n >= 1 && n <= 8 ? `8e ${n}` : null;
}

/** « Vainq. quart 1 » → « Quart 1 » ; null pour une place de poule (« 1er A »). */
export function sourceDe(place: string): string | null {
  const m = /^Vainq\. (.+)$/.exec(place);
  return m ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : null;
}

export interface CaseEquipe {
  /** Club connu (id), sinon null et `place` reste affichée telle quelle. */
  club: string | null;
  place: string;
  /** Buts marqués, et tirs au but réussis, quand le match a commencé. */
  buts?: number | null;
  tab?: number | null;
  forfait?: boolean;
  gagne?: boolean;
  perd?: boolean;
}

export interface EtatRencontre {
  equipes: [CaseEquipe, CaseEquipe];
  statut?: Match["statut"];
}

/**
 * Équipes et scores de chaque rencontre du tableau.
 * `rencontres` : code → places prévues (« 1er A », « Vainq. 8e 1 »…), `qualifies` : place de poule → club (id) si connu.
 */
export function remplirTableau(
  rencontres: { code: string; equipes: [string, string] }[],
  matchs: MatchTableau[],
  qualifies: Record<string, string | undefined> = {},
): Record<string, EtatRencontre> {
  const parCode = new Map<string, MatchTableau>();
  for (const m of matchs) {
    const c = codeTableau(m);
    if (c) parCode.set(c, m);
  }
  const etat: Record<string, EtatRencontre> = {};
  for (const r of rencontres) {
    const m = parCode.get(r.code);
    if (m) {
      const v = vainqueur(m);
      const joue = m.statut === "en cours" || m.statut === "terminé";
      const caseDe = (cote: "domicile" | "exterieur", i: 0 | 1): CaseEquipe => {
        const club = cote === "domicile" ? m.club_domicile : m.club_exterieur;
        return {
          club,
          place: r.equipes[i],
          ...(joue ? { buts: cote === "domicile" ? m.buts_domicile : m.buts_exterieur, tab: cote === "domicile" ? m.tab_domicile : m.tab_exterieur } : {}),
          forfait: m.forfait === cote,
          gagne: v === club,
          perd: v != null && v !== club,
        };
      };
      etat[r.code] = { equipes: [caseDe("domicile", 0), caseDe("exterieur", 1)], statut: m.statut };
    } else {
      const caseDe = (place: string): CaseEquipe => {
        const src = sourceDe(place);
        const precedent = src ? parCode.get(src) : undefined;
        return { club: src ? (precedent ? vainqueur(precedent) : null) : (qualifies[place] ?? null), place };
      };
      etat[r.code] = { equipes: [caseDe(r.equipes[0]), caseDe(r.equipes[1])] };
    }
  }
  return etat;
}
