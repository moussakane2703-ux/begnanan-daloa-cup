import { test } from "node:test";
import assert from "node:assert/strict";
import { codeTableau, remplirTableau, sourceDe, vainqueur } from "./tableauFinal.ts";

const base = {
  phase: "Huitièmes", date_heure: "2026-12-15T16:00:00+00:00", statut: "terminé" as const,
  club_domicile: "A", club_exterieur: "B", buts_domicile: 1, buts_exterieur: 0,
  tab_domicile: null, tab_exterieur: null, forfait: null,
};

test("vainqueur au score, aux tirs au but et par forfait", () => {
  assert.equal(vainqueur(base), "A");
  assert.equal(vainqueur({ ...base, buts_domicile: 0, buts_exterieur: 2 }), "B");
  assert.equal(vainqueur({ ...base, buts_exterieur: 1 }), null, "nul sans tirs au but");
  assert.equal(vainqueur({ ...base, buts_exterieur: 1, tab_domicile: 3, tab_exterieur: 4 }), "B");
  assert.equal(vainqueur({ ...base, forfait: "domicile" as const }), "B");
  assert.equal(vainqueur({ ...base, statut: "en cours" as const }), null);
});

test("place dans le tableau", () => {
  assert.equal(codeTableau(base), "8e 1");
  assert.equal(codeTableau({ ...base, date_heure: "2026-12-22T16:00:00+00:00" }), "8e 8");
  assert.equal(codeTableau({ ...base, phase: "Quarts", tableau: "Quart 2" }), "Quart 2");
  assert.equal(codeTableau({ ...base, phase: "Poules" }), null);
  assert.equal(sourceDe("Vainq. quart 3"), "Quart 3");
  assert.equal(sourceDe("1er A"), null);
});

test("le vainqueur d'un 8e apparaît en quart avant que l'autre 8e soit joué", () => {
  const rencontres: { code: string; equipes: [string, string] }[] = [
    { code: "8e 1", equipes: ["1er A", "2e B"] },
    { code: "8e 3", equipes: ["1er C", "2e D"] },
    { code: "Quart 1", equipes: ["Vainq. 8e 1", "Vainq. 8e 3"] },
  ];
  const matchs = [base, { ...base, date_heure: "2026-12-17T16:00:00+00:00", statut: "programmé" as const, club_domicile: "C", club_exterieur: "D", buts_domicile: null, buts_exterieur: null }];
  const e = remplirTableau(rencontres, matchs);
  assert.deepEqual(e["Quart 1"].equipes.map((x) => x.club), ["A", null]);
  assert.equal(e["8e 1"].equipes[0].gagne, true);
  assert.equal(e["8e 1"].equipes[1].perd, true);
  assert.equal(e["8e 3"].equipes[0].buts, undefined, "pas de score avant le coup d'envoi");
});
