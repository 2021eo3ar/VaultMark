import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { db } from "@/db";
import { users } from "@/db/schema";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createClient();
    const { data: { user }, error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (!error && user) {
      // Upsert user into our public.users table
      try {
        await db.insert(users)
          .values({
            id: user.id,
            email: user.email!,
            name: user.user_metadata.full_name,
            avatarUrl: user.user_metadata.avatar_url,
          })
          .onConflictDoUpdate({
            target: users.id,
            set: {
              email: user.email!,
              name: user.user_metadata.full_name,
              avatarUrl: user.user_metadata.avatar_url,
              updatedAt: new Date(),
            }
          });
      } catch (dbError) {
        console.error("Error syncing user to database:", dbError);
        // We still redirect to next even if sync fails, but maybe worth handling
      }
      
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/auth/auth-code-error`);
}
