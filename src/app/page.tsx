import { createClient } from "@/utils/supabase/server";
import LoginButton from "@/components/LoginButton";
import BookmarkForm from "@/components/BookmarkForm";
import BookmarkList from "@/components/BookmarkList";
import { getBookmarks, addBookmark, deleteBookmark } from "./actions";
import { LogOut } from "lucide-react";
import { redirect } from "next/navigation";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-950 text-white">
        <div className="max-w-2xl text-center space-y-8">
          <h1 className="text-7xl font-extrabold tracking-tight bg-linear-to-br from-blue-400 via-indigo-500 to-purple-600 bg-clip-text text-transparent">
            Vaultmark
          </h1>
          <p className="text-xl text-slate-400">
            Smart bookmarking for the modern web. Real-time, private, and stunning.
          </p>
          <div className="flex justify-center">
            <LoginButton />
          </div>
        </div>
      </main>
    );
  }

  const bookmarks = await getBookmarks();

  // Explicit server action for logout
  async function logout() {
    "use server";
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/");
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-12">
        <header className="flex items-center justify-between pb-8 border-b border-slate-800">
          <div>
            <h1 className="text-3xl font-bold bg-linear-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
              Vaultmark
            </h1>
            <p className="text-slate-400">Signed in as {user.email}</p>
          </div>
          <form action={logout}>
            <button
              type="submit"
              className="px-4 py-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-all flex items-center gap-2"
            >
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </form>
        </header>

        <section className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          <div className="lg:col-span-1">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
              Add Bookmark
            </h2>
            <BookmarkForm onAdd={addBookmark} />
          </div>
          <div className="lg:col-span-3">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
              Your Collection
            </h2>
            <BookmarkList 
              initialBookmarks={JSON.parse(JSON.stringify(bookmarks))} 
              userId={user.id} 
              onDelete={deleteBookmark}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
