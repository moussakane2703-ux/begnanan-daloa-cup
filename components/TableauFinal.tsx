import { Fragment, type CSSProperties } from "react";
import { COTE_DROIT, COTE_GAUCHE, FINALE, QUALIFIES, type RencontreFinale } from "@/lib/phasesFinales";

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

function Equipe({ place }: { place: string }) {
  const q = QUALIFIES[place];
  if (!q) return <div className={`tfx-eq${/^(1er|2e) /.test(place) ? " tfx-att" : ""}`}><i />{place}</div>;
  return (
    <div className="tfx-eq tfx-ok">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={q.logo} alt="" />
      <span>{q.nom}</span>
      <small>{place}</small>
    </div>
  );
}

function Carte({ r, x, y, w, h, petit }: { r: RencontreFinale; x: number; y: number; w: number; h: number; petit?: boolean }) {
  return (
    <div className={`tfx-c${petit ? " tfx-p" : ""}`} style={pos(x, y, w, h)}>
      <div className="tfx-t"><b>{r.code}</b><span>{r.date}</span></div>
      <Equipe place={r.equipes[0]} />
      <Equipe place={r.equipes[1]} />
    </div>
  );
}

const miroir = (x: number, w: number) => L - x - w;

function Cote({ c, gauche }: { c: typeof COTE_GAUCHE; gauche: boolean }) {
  const xf = (k: keyof typeof X) => (gauche ? X[k] : miroir(X[k], W[k]));
  return (
    <>
      {c.huitiemes.map((r, i) => <Carte key={r.code} r={r} x={xf("h")} y={Y8[i]} w={W.h} h={H8} />)}
      {c.quarts.map((r, i) => <Carte key={r.code} r={r} x={xf("q")} y={YQ[i]} w={W.q} h={HQ} petit />)}
      <Carte r={c.demie} x={xf("d")} y={YD} w={W.d} h={HQ} petit />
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

/** Tableau des phases finales : moitié gauche, finale au centre, moitié droite. */
export function TableauFinal() {
  const d = traits(true) + traits(false);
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
          <Cote c={COTE_GAUCHE} gauche />
          <Cote c={COTE_DROIT} gauche={false} />
          <div className="tfx-c tfx-f" style={pos(FIN.x, FIN.y, FIN.w)}>
            <div className="tfx-t"><b>Finale</b><span>{FINALE.date}</span></div>
            <Equipe place={FINALE.equipes[0]} />
            <Equipe place={FINALE.equipes[1]} />
          </div>
          <div className="tfx-pied">Aucun match le 31 décembre · Espace CP1–Orly, Daloa · Suivez en live sur TikTok : <b>begnanan_daloa_cup</b></div>
        </div>
      </div>
    </div>
  );
}
