/**
 * Logos et images hébergés par le site lui-même (dossiers public/clubs, public/partenaires…) :
 * beaucoup sont enregistrés avec l'ancienne adresse complète (https://begnanan-daloa-cup.vercel.app/…).
 * On les lit depuis la même adresse que la page ouverte, pour qu'ils s'affichent même quand
 * l'ancienne adresse vercel.app est lente, bloquée par le réseau ou refusée par le navigateur.
 * Les autres adresses (photos Supabase, images intégrées) sont laissées telles quelles.
 */
export function imageLocale(url: string | null | undefined): string | null {
  if (!url) return null;
  const local = url.match(/^https?:\/\/(?:begnanan-daloa-cup\.vercel\.app|(?:www\.)?begnanandaloacup\.com)(\/.*)$/i);
  return local ? local[1] : url;
}
