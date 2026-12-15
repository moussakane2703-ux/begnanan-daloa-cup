import { Fragment, type CSSProperties } from "react";
import { COTE_DROIT, COTE_GAUCHE, FINALE, QUALIFIES, type RencontreFinale } from "@/lib/phasesFinales";
import { remplirTableau, type CaseEquipe, type EtatRencontre } from "@/lib/tableauFinal";
import type { Club, Match } from "@/lib/types";

/*
 * Tableau des phases finales dessiné comme l'affiche officielle : fond vert, cartes blanches à en-tête jaune,
 * logo du tournoi au centre, finale au milieu. Les positions sont données sur une grille de 2000 x 1250
 * et mises à l'échelle avec la largeur du bloc (unités cqw).
 */

const L = 2000; // largeur de référence
const X = { h: 20, q: 330, d: 610 };
const W = { h: 280, q: 240, d: 230 };
const H8 = 130;
const HQ = 120;
const Y8 = [290, 500, 710, 920];
const YQ = [400, 820];
const YD = 610;
const FIN = { x: 845, y: 572, w: 310 };

const pos = (x: number, y: number, w: number, h?: number) =>
  ({ "--x": x, "--y": y, "--w": w, ...(h ? { "--h": h } : {}) }) as CSSProperties;

/** Nom et logo d'un club : ceux de l'affiche (« QUALIFIES ») si on connaît sa place de poule, sinon ceux de la base. */
type Fiche = (club: string) => { nom: string; logo: string | null; place?: string } | null;

function Equipe({ c, fiche, huitieme }: { c: CaseEquipe; fiche: Fiche; huitieme: boolean }) {
  const q = c.club ? fiche(c.club) : null;
  if (!q) return <div className={`tfx-eq${/^(1er|2e) /.test(c.place) ? " tfx-att" : ""}`}><i />{c.place}</div>;
  const score = c.forfait ? "F" : c.buts != null ? `${c.buts}${c.tab != null ? ` (${c.tab})` : ""}` : null;
  return (
    <div className={`tfx-eq tfx-ok${c.gagne ? " tfx-gagne" : ""}${c.perd ? " tfx-perd" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {q.logo ? <img src={q.logo} alt="" /> : <i />}
      <span>{q.nom}</span>
      {score != null ? <em className="tfx-sc" title={c.tab != null ? "Score (tirs au but)" : c.forfait ? "Forfait" : "Score"}>{score}</em> : huitieme && q.place && <small>{q.place}</small>}
    </div>
  );
}

function Carte({ r, e, fiche, x, y, w, h, petit }: { r: RencontreFinale; e: EtatRencontre; fiche: Fiche; x: number; y: number; w: number; h: number; petit?: boolean }) {
  const huitieme = r.code.startsWith("8e");
  return (
    <div className={`tfx-c${petit ? " tfx-p" : ""}`} style={pos(x, y, w, h)}>
      <div className="tfx-t"><b>{r.code}</b><span>{e.statut === "en cours" ? "En direct" : e.statut === "terminé" ? "Terminé" : r.date}</span></div>
      <Equipe c={e.equipes[0]} fiche={fiche} huitieme={huitieme} />
      <Equipe c={e.equipes[1]} fiche={fiche} huitieme={huitieme} />
    </div>
  );
}

const miroir = (x: number, w: number) => L - x - w;

function Cote({ c, gauche, etat, fiche }: { c: typeof COTE_GAUCHE; gauche: boolean; etat: Record<string, EtatRencontre>; fiche: Fiche }) {
  const xf = (k: keyof typeof X) => (gauche ? X[k] : miroir(X[k], W[k]));
  return (
    <>
      {c.huitiemes.map((r, i) => <Carte key={r.code} r={r} e={etat[r.code]} fiche={fiche} x={xf("h")} y={Y8[i]} w={W.h} h={H8} />)}
      {c.quarts.map((r, i) => <Carte key={r.code} r={r} e={etat[r.code]} fiche={fiche} x={xf("q")} y={YQ[i]} w={W.q} h={HQ} petit />)}
      <Carte r={c.demie} e={etat[c.demie.code]} fiche={fiche} x={xf("d")} y={YD} w={W.d} h={HQ} petit />
    </>
  );
}

/** Traits du tableau (un côté) ; `m` retourne l'abscisse pour le côté droit. */
function traits(gauche: boolean) {
  const m = (x: number) => (gauche ? x : L - x);
  const mil8 = Y8.map((y) => y + H8 / 2);
  const milQ = YQ.map((y) => y + HQ / 2);
  const milD = YD + HQ / 2;
  const fourche = (y1: number, y2: number, x1: number, x2: number) => {
    const xm = (x1 + x2) / 2;
    return `M${m(x1)} ${y1}H${m(xm)}V${y2}H${m(x1)}M${m(xm)} ${(y1 + y2) / 2}H${m(x2)}`;
  };
  const x8 = X.h + W.h, xq = X.q + W.q, xd = X.d + W.d;
  return (
    fourche(mil8[0], mil8[1], x8, X.q) +
    fourche(mil8[2], mil8[3], x8, X.q) +
    fourche(milQ[0], milQ[1], xq, X.d) +
    `M${m(xd)} ${milD}H${m(FIN.x)}`
  );
}

const RENCONTRES: RencontreFinale[] = [COTE_GAUCHE, COTE_DROIT].flatMap((c) => [...c.huitiemes, ...c.quarts, c.demie]).concat(FINALE);

/**
 * Tableau des phases finales : moitié gauche, finale au centre, moitié droite.
 * Rempli tout seul à partir des matchs : score de chaque rencontre, vainqueur qui avance au tour suivant.
 */
export function TableauFinal({ matchs, clubs }: { matchs: Match[]; clubs: Club[] }) {
  const d = traits(true) + traits(false);
  const etat = remplirTableau(RENCONTRES, matchs);
  // Place de poule de chaque club des 8es (« 1er A »…), pour reprendre le nom et le logo de l'affiche.
  const placeDe = new Map<string, string>();
  for (const r of RENCONTRES.filter((x) => x.code.startsWith("8e"))) {
    etat[r.code].equipes.forEach((c) => c.club && placeDe.set(c.club, c.place));
  }
  const fiche: Fiche = (id) => {
    const place = placeDe.get(id);
    const q = place ? QUALIFIES[place] : undefined;
    if (q) return { ...q, place };
    const club = clubs.find((x) => x.id === id);
    return club ? { nom: club.nom, logo: club.logo_url } : null;
  };
  return (
    <div className="tfx-scroll" role="region" aria-label="Tableau des phases finales" tabIndex={0}>
      <div className="tfx">
        <div className="tfx-in">
          <svg className="tfx-svg" viewBox="0 0 2000 1250" aria-hidden="true">
            <path d={d} fill="none" stroke="#063d14" strokeWidth="9" opacity=".55" strokeLinejoin="round" />
            <path d={d} fill="none" stroke="#f5c400" strokeWidth="4" strokeLinejoin="round" />
          </svg>
          <div className="tfx-h1">Tableau des <span>phases finales</span></div>
          <div className="tfx-sous">Bêgnanan Daloa Cup 2026 · des huitièmes à la finale</div>
          {[["8es de finale", X.h, W.h], ["Quarts", X.q - 10, 260], ["Demi-finales", X.d - 15, 260]].map(([t, x, w]) => (
            <Fragment key={`g${t}`}>
              <div className="tfx-tour" style={pos(x as number, 212, w as number)}>{t}</div>
              <div className="tfx-tour" style={pos(miroir(x as number, w as number), 212, w as number)}>{t}</div>
            </Fragment>
          ))}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="tfx-logo" src="/logo.webp" alt="" style={pos(850, 215, 300)} />
          <Cote c={COTE_GAUCHE} gauche etat={etat} fiche={fiche} />
          <Cote c={COTE_DROIT} gauche={false} etat={etat} fiche={fiche} />
          <div className="tfx-c tfx-f" style={pos(FIN.x, FIN.y, FIN.w)}>
            <div className="tfx-t"><b>Finale</b><span>{FINALE.date}</span></div>
            <Equipe c={etat.Finale.equipes[0]} fiche={fiche} huitieme={false} />
            <Equipe c={etat.Finale.equipes[1]} fiche={fiche} huitieme={false} />
          </div>
          <div className="tfx-pied">Un match par jour à 16 h · Espace CP1–Orly, Daloa · Suivez en live sur TikTok : <b>begnanan_daloa_cup</b></div>
        </div>
      </div>
    </div>
  );
}
