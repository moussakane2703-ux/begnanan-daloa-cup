-- Tableau des phases finales mis à jour tout seul (15/12/2026).
-- Chaque match éliminatoire porte sa place dans le tableau (« 8e 1 », « Quart 3 », « Demie 2 », « Finale »).
-- Dès qu'un match est terminé avec un vainqueur, et que l'autre match qui mène au même tour l'est aussi,
-- la rencontre suivante est créée dans la table matchs (date et heure du calendrier) : le comité n'a
-- rien à saisir et peut lancer le direct le jour J.
-- Vainqueur : l'équipe adverse en cas de forfait, sinon le meilleur score, sinon les tirs au but.
-- Si un résultat est corrigé et change le vainqueur, la rencontre suivante est corrigée tant qu'elle n'a pas commencé.
-- À exécuter après 0021 ; peut être rejoué sans risque.

alter table matchs add column if not exists tableau text;
create unique index if not exists matchs_tableau_idx on matchs (tableau) where tableau is not null;
comment on column matchs.tableau is 'Place du match dans le tableau final (8e 1…8e 8, Quart 1…4, Demie 1, Demie 2, Finale) ; null en poules.';

-- Les 8es déjà en base : un par jour à 16 h, 8e 1 le 15/12 … 8e 8 le 22/12.
update matchs set tableau = '8e ' || (extract(day from date_heure at time zone 'UTC')::int - 14)
where phase = 'Huitièmes' and tableau is null
  and date_heure >= '2026-12-15' and date_heure < '2026-12-23';

-- Suite du tableau : quel match mène où, et quand se joue la rencontre (16 h à Daloa = 16 h UTC).
create table if not exists prive.tableau_suite (
  code text primary key,
  phase text not null,
  source_domicile text not null,
  source_exterieur text not null,
  date_heure timestamptz not null
);
alter table prive.tableau_suite enable row level security;
revoke all on prive.tableau_suite from anon, authenticated;
insert into prive.tableau_suite values
  ('Quart 1', 'Quarts', '8e 1', '8e 3', '2026-12-23 16:00+00'),
  ('Quart 2', 'Quarts', '8e 2', '8e 4', '2026-12-24 16:00+00'),
  ('Quart 3', 'Quarts', '8e 5', '8e 7', '2026-12-25 16:00+00'),
  ('Quart 4', 'Quarts', '8e 6', '8e 8', '2026-12-26 16:00+00'),
  ('Demie 1', 'Demi-finales', 'Quart 1', 'Quart 3', '2026-12-27 16:00+00'),
  ('Demie 2', 'Demi-finales', 'Quart 2', 'Quart 4', '2026-12-28 16:00+00'),
  ('Finale', 'Finale', 'Demie 1', 'Demie 2', '2027-01-03 16:00+00')
on conflict (code) do update set phase = excluded.phase, source_domicile = excluded.source_domicile,
  source_exterieur = excluded.source_exterieur, date_heure = excluded.date_heure;

-- Vainqueur d'un match terminé (null tant qu'il n'y en a pas : match en cours, nul sans tirs au but…).
create or replace function prive.vainqueur(m matchs)
returns uuid
language sql immutable
as $$
  select case
    when m.statut <> 'terminé' then null
    when m.forfait = 'domicile' then m.club_exterieur
    when m.forfait = 'exterieur' then m.club_domicile
    when m.buts_domicile is null or m.buts_exterieur is null then null
    when m.buts_domicile > m.buts_exterieur then m.club_domicile
    when m.buts_domicile < m.buts_exterieur then m.club_exterieur
    when m.tab_domicile is null or m.tab_exterieur is null then null
    when m.tab_domicile > m.tab_exterieur then m.club_domicile
    when m.tab_domicile < m.tab_exterieur then m.club_exterieur
  end
$$;

-- Crée ou corrige la rencontre qui suit le match qui vient de changer.
create or replace function prive.avancer_tableau()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  s prive.tableau_suite;
  dom uuid;
  ext uuid;
  suivant matchs;
begin
  for s in select * from prive.tableau_suite where new.tableau in (source_domicile, source_exterieur) loop
    select prive.vainqueur(m) into dom from matchs m where m.tableau = s.source_domicile;
    select prive.vainqueur(m) into ext from matchs m where m.tableau = s.source_exterieur;
    continue when dom is null or ext is null or dom = ext;
    select * into suivant from matchs where tableau = s.code;
    if suivant.id is null then
      insert into matchs (phase, poule, club_domicile, club_exterieur, date_heure, tableau)
      values (s.phase, null, dom, ext, s.date_heure, s.code);
    elsif suivant.statut = 'programmé' and (suivant.club_domicile, suivant.club_exterieur) is distinct from (dom, ext) then
      update matchs set club_domicile = dom, club_exterieur = ext, modifie_le = now() where id = suivant.id;
    end if;
  end loop;
  return null;
end;
$$;

drop trigger if exists avancer_tableau on matchs;
create trigger avancer_tableau after insert or update on matchs
  for each row when (new.tableau is not null) execute function prive.avancer_tableau();

-- Rattrapage : fait avancer les vainqueurs déjà connus.
update matchs set tableau = tableau where tableau is not null and statut = 'terminé';
