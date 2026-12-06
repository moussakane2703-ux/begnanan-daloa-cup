import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Formulaires avec photos (inscription d'un club et de ses joueurs) : photos réduites à
  // quelques dizaines de Ko sur le téléphone, mais nombreuses.
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  // Photos déposées dans Supabase (logos envoyés par les clubs…) servies depuis l'adresse du site :
  // voir lib/images.ts.
  async rewrites() {
    const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
    return supabase ? [{ source: "/stockage/:chemin*", destination: `${supabase.replace(/\/$/, "")}/storage/v1/object/public/:chemin*` }] : [];
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }],
  },
};

export default nextConfig;
