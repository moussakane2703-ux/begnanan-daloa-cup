/**
 * Logos et images lus depuis l'adresse du site ouvert, pour qu'ils s'affichent même quand une
 * autre adresse est lente, bloquée par le réseau ou refusée par le navigateur :
 * - les fichiers du site (public/clubs, public/partenaires…) souvent enregistrés avec l'ancienne
 *   adresse complète (https://begnanan-daloa-cup.vercel.app/…) deviennent un chemin relatif ;
 * - les photos déposées dans Supabase (logos envoyés par les clubs) passent par /stockage/…,
 *   que le site relaie vers Supabase (voir next.config.ts).
 * Les autres adresses (images intégrées, autres sites) sont laissées telles quelles.
 */
export function imageLocale(url: string | null | undefined, supabase = process.env.NEXT_PUBLIC_SUPABASE_URL): string | null {
  if (!url) return null;
  const local = url.match(/^https?:\/\/(?:begnanan-daloa-cup\.vercel\.app|(?:www\.)?begnanandaloacup\.com)(\/.*)$/i);
  if (local) return local[1];
  const prefixe = supabase ? `${supabase.replace(/\/$/, "")}/storage/v1/object/public/` : null;
  if (prefixe && url.startsWith(prefixe)) return `/stockage/${url.slice(prefixe.length)}`;
  return url;
}
