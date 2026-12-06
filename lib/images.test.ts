import { test } from "node:test";
import assert from "node:assert/strict";
import { imageLocale } from "./images.ts";

test("imageLocale : les logos du site sont lus depuis la page ouverte", () => {
  assert.equal(imageLocale("https://begnanan-daloa-cup.vercel.app/clubs/baraka.webp"), "/clubs/baraka.webp");
  assert.equal(imageLocale("https://www.begnanandaloacup.com/clubs/orly-mc.webp?v=2"), "/clubs/orly-mc.webp?v=2");
  assert.equal(imageLocale("https://begnanandaloacup.com/partenaires/hype.webp"), "/partenaires/hype.webp");
});

test("imageLocale : les autres adresses ne changent pas", () => {
  const s = "https://abc.supabase.co/storage/v1/object/public/photos/demandes/x/0";
  assert.equal(imageLocale(s), s);
  assert.equal(imageLocale("data:image/webp;base64,AAAA"), "data:image/webp;base64,AAAA");
  assert.equal(imageLocale(null), null);
});

test("imageLocale : les photos Supabase passent par le site", () => {
  const base = "https://abc.supabase.co";
  assert.equal(imageLocale(`${base}/storage/v1/object/public/photos/demandes/x/y.jpg`, base), "/stockage/photos/demandes/x/y.jpg");
  assert.equal(imageLocale("https://autre.supabase.co/storage/v1/object/public/photos/a.jpg", base), "https://autre.supabase.co/storage/v1/object/public/photos/a.jpg");
});
