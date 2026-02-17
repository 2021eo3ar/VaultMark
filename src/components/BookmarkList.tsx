"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { type Bookmark } from "@/db/schema";
import { Trash2, ExternalLink } from "lucide-react";

export default function BookmarkList({ 
  initialBookmarks, 
  userId,
  onDelete 
}: { 
  initialBookmarks: Bookmark[];
  userId: string;
  onDelete: (id: string) => Promise<void>;
}) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks);
  const supabase = createClient();

  useEffect(() => {
    setBookmarks(initialBookmarks);
  }, [initialBookmarks]);

  useEffect(() => {
    const channel = supabase
      .channel("bookmarks-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookmarks",
          filter: `user_id=eq.${userId}`,
        },
        async (payload) => {
          if (payload.eventType === "INSERT") {
            const newBookmark = payload.new as Bookmark;
            setBookmarks((prev) => [newBookmark, ...prev]);
          } else if (payload.eventType === "DELETE") {
            const deletedId = payload.old.id;
            setBookmarks((prev) => prev.filter((b) => b.id !== deletedId));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, userId]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {bookmarks.length === 0 ? (
        <div className="col-span-full py-12 text-center text-slate-500 border-2 border-dashed border-slate-800 rounded-2xl">
          No bookmarks yet. Add one above!
        </div>
      ) : (
        bookmarks.map((bookmark) => (
          <div
            key={bookmark.id}
            className="group p-6 bg-slate-800/30 border border-slate-700 rounded-2xl hover:border-blue-500/50 transition-all hover:shadow-[0_0_20px_rgba(59,130,246,0.1)] flex flex-col justify-between"
          >
            <div>
              <h3 className="text-lg font-semibold text-slate-100 mb-2 truncate" title={bookmark.title}>
                {bookmark.title}
              </h3>
              <p className="text-sm text-slate-400 mb-4 truncate" title={bookmark.url}>
                {bookmark.url}
              </p>
            </div>
            <div className="flex items-center justify-between mt-4">
              <a
                href={bookmark.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-slate-400 hover:text-blue-400 transition-colors"
              >
                <ExternalLink size={20} />
              </a>
              <button
                onClick={() => onDelete(bookmark.id)}
                className="p-2 text-slate-400 hover:text-red-400 transition-colors"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
