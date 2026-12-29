-- 15/12/2026 : les huitièmes de finale n'existaient que dans le tableau (lib/phasesFinales.ts),
-- pas dans la table matchs. Sans ligne en base, le comité ne pouvait pas lancer le direct
-- et le site n'affichait aucun match en cours. Un match par jour à 16 h (heure d'Abidjan = UTC).
insert into matchs (phase, poule, club_domicile, club_exterieur, date_heure)
select 'Huitièmes', null, d.id, e.id, x.date_heure::timestamptz
from (values
  ('Soweto MC',      'Super junior D''Huberson', '2026-12-15 16:00+00'),
  ('ABATTOIRE FC',   'Orly MC',                  '2026-12-16 16:00+00'),
  ('Shangaï FC',     'FC Sissoko',               '2026-12-17 16:00+00'),
  ('PHENO STAR',     'J.U.D MC',                 '2026-12-18 16:00+00'),
  ('FC Phénix',      'FC Milito Orly',           '2026-12-19 16:00+00'),
  ('TEAM GBOGUHE',   'F.C RÉVOLUTION',           '2026-12-20 16:00+00'),
  ('Segou',          'FC Barça',                 '2026-12-21 16:00+00'),
  ('Dream Team FC',  'Texas MC',                 '2026-12-22 16:00+00')
) as x(dom, ext, date_heure)
join clubs d on d.nom = x.dom
join clubs e on e.nom = x.ext
where not exists (select 1 from matchs m where m.phase = 'Huitièmes' and m.club_domicile = d.id and m.club_exterieur = e.id);
