"use server";

import { db } from "@/db";
import { bookmarks } from "@/db/schema";
import { createClient } from "@/utils/supabase/server";
import { eq, and, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function addBookmark(url: string, title: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  await db.insert(bookmarks).values({
    userId: user.id as any, // casting because of uuid/string mismatch potential in types
    url,
    title,
  });

  revalidatePath("/");
}

export async function deleteBookmark(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  await db.delete(bookmarks).where(
    and(
      eq(bookmarks.id, id),
      eq(bookmarks.userId, user.id as any)
    )
  );

  revalidatePath("/");
}

export async function getBookmarks() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return [];

  return await db.query.bookmarks.findMany({
    where: eq(bookmarks.userId, user.id as any),
    orderBy: [desc(bookmarks.createdAt)],
  });
}
