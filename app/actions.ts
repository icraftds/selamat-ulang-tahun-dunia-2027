"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { createWish, databaseConfigured, WISH_LIST_CACHE_TAG } from "@/lib/db";

export type FormState = { error: string };

export async function saveWish(_state: FormState, form: FormData): Promise<FormState> {
  const from = String(form.get("from") ?? "").trim();
  const to = String(form.get("to") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();
  const goals = form.getAll("goal").map(value => String(value).trim()).filter(Boolean);
  if (!from || !to || !message) return {error:"Lengkapi From, To, dan Message terlebih dahulu."};
  if (from.length > 100 || to.length > 100 || message.length > 30000 || goals.length > 30 || goals.some(goal => goal.length > 500)) {
    return {error:"Periksa panjang nama, pesan, dan daftar harapanmu."};
  }
  if (!databaseConfigured()) return {error:"Database belum terhubung. Hubungkan Neon untuk menyimpan ucapan."};
  let id: string;
  try {
    id = await createWish({from,to,message,goals});
  } catch {
    return {error:"Ucapan belum tersimpan. Coba lagi sebentar."};
  }
  revalidateTag(WISH_LIST_CACHE_TAG);
  revalidatePath("/");
  revalidatePath("/wishes");
  redirect("/wish/" + id + "?saved=1");
}
