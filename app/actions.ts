"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { createWish, databaseConfigured, WISH_LIST_CACHE_TAG } from "@/lib/db";

export type FormState = { error: string };

const COOLDOWN_COOKIE = "hardoki_last_wish";
const COOLDOWN_MS = 25_000;

const SPAM_PATTERN =
  /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|xyz|site|online|vip|bet|id|co|io)\b|slot\s*gacor|judol|judi\s*online|togel|maxwin|rtp\s*live|zeus\s*88|daftar\s*slot|deposit\s*pulsa)/i;

export async function saveWish(_state: FormState, form: FormData): Promise<FormState> {
  // Honeypot anti-bot check
  if (String(form.get("website") ?? "").trim() !== "") {
    return { error: "Permintaan tidak dapat diproses." };
  }

  const from = String(form.get("from") ?? "").trim();
  const to = String(form.get("to") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();
  const contactRaw = String(form.get("contact") ?? "").trim();
  const goals = form
    .getAll("goal")
    .map((value) => String(value).trim())
    .filter(Boolean);

  if (!from || !to || !message) {
    return { error: "Lengkapi From, To, dan Message terlebih dahulu." };
  }

  if (
    from.length > 80 ||
    to.length > 80 ||
    message.length > 2500 ||
    contactRaw.length > 120 ||
    goals.length > 20 ||
    goals.some((goal) => goal.length > 300)
  ) {
    return {
      error: "Periksa panjang nama (maks 80), pesan (maks 2.500 karakter), dan daftar harapanmu.",
    };
  }

  let contact: string | null = null;
  if (contactRaw !== "") {
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contactRaw);
    const digitsOnly = contactRaw.replace(/[\s\-()+.]/g, "");
    const isPhone = /^\d{8,16}$/.test(digitsOnly);
    if (!isEmail && !isPhone) {
      return {
        error: "Masukkan format Email atau nomor WhatsApp yang valid, atau kosongkan saja jika tidak ingin diisi.",
      };
    }
    contact = contactRaw;
  }

  const combinedText = `${from} ${to} ${message} ${goals.join(" ")}`;
  if (SPAM_PATTERN.test(combinedText)) {
    return {
      error: "Tautan atau promosi tidak diperbolehkan. Tulis harapan dan doamu dengan tulus ya.",
    };
  }

  // Cooldown 25 detik per perangkat untuk mencegah spam flood
  const cookieStore = await cookies();
  const lastSentRaw = Number(cookieStore.get(COOLDOWN_COOKIE)?.value ?? "0");
  const now = Date.now();
  if (Number.isFinite(lastSentRaw) && lastSentRaw > 0 && now - lastSentRaw < COOLDOWN_MS) {
    const waitSec = Math.ceil((COOLDOWN_MS - (now - lastSentRaw)) / 1000);
    return {
      error: `Tunggu ${waitSec} detik lagi sebelum mengirim harapan berikutnya.`,
    };
  }

  if (!databaseConfigured()) {
    return { error: "Database belum terhubung. Hubungkan Neon untuk menyimpan ucapan." };
  }

  let id: string;
  try {
    id = await createWish({ from, to, message, goals, contact });
  } catch {
    return { error: "Ucapan belum tersimpan. Coba lagi sebentar." };
  }

  cookieStore.set(COOLDOWN_COOKIE, String(now), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60,
    path: "/",
  });

  revalidateTag(WISH_LIST_CACHE_TAG);
  revalidatePath("/");
  revalidatePath("/wishes");
  redirect("/wish/" + id + "?saved=1");
}
