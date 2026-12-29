-- 29/12/2026 : comme pour les 8es, les quarts n'existaient que dans le tableau (lib/phasesFinales.ts).
-- Sans ligne dans matchs, pas de « Coup d'envoi » possible ni de direct sur le site.
-- Horaires de la reprise du 28/12 (heure d'Abidjan = UTC).
insert into matchs (phase, poule, club_domicile, club_exterieur, date_heure)
select 'Quarts', null, d.id, e.id, x.date_heure::timestamptz
from (values
  ('Soweto MC',      'Shangaï FC',     '2026-12-29 16:30+00'),
  ('ABATTOIRE FC',   'J.U.D MC',       '2026-12-30 16:00+00'),
  ('FC Milito Orly', 'Segou',          '2027-01-01 16:00+00'),
  ('F.C RÉVOLUTION', 'Dream Team FC',  '2027-01-02 16:00+00')
) as x(dom, ext, date_heure)
join clubs d on d.nom = x.dom
join clubs e on e.nom = x.ext
where not exists (select 1 from matchs m where m.phase = 'Quarts' and m.club_domicile = d.id and m.club_exterieur = e.id);
