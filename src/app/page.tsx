"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabaseClient";

type Bookmark = {
  id: string;
  url: string;
  title: string;
  created_at: string | null;
  user_id: string;
};

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loadingBookmarks, setLoadingBookmarks] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let channel: any;

    const init = async () => {
      setLoadingUser(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      setUser(user ?? null);
      setLoadingUser(false);

      if (user) {
        fetchBookmarks(user.id);
        subscribe(user.id);
      }
    };

    const fetchBookmarks = async (userId: string) => {
      setLoadingBookmarks(true);
      const { data, error } = await supabase
        .from("bookmarks")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (!error && data) setBookmarks(data);
      setLoadingBookmarks(false);
    };

    const subscribe = (userId: string) => {
      channel = supabase
        .channel("realtime-bookmarks")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "bookmarks",
            filter: `user_id=eq.${userId}`,
          },
          () => fetchBookmarks(userId)
        )
        .subscribe();
    };

    init();

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);

      if (currentUser) {
        fetchBookmarks(currentUser.id);
        subscribe(currentUser.id);
      } else {
        setBookmarks([]);
      }
    });

    return () => {
      data.subscription.unsubscribe();
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  const handleSignIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user) return;
    if (!title.trim() || !url.trim()) {
      setError("Please enter both title and URL.");
      return;
    }

    let normalizedUrl = url.trim();
    if (!/^https?:\/\//i.test(normalizedUrl)) normalizedUrl = `https://${normalizedUrl}`;

    try {
      new URL(normalizedUrl);
    } catch {
      setError("Invalid URL format.");
      return;
    }

    setAdding(true);
    const { error } = await supabase.from("bookmarks").insert([
      { title: title.trim(), url: normalizedUrl, user_id: user.id },
    ]);

    if (error) setError("Failed to add bookmark.");
    else {
      setTitle("");
      setUrl("");
    }

    setAdding(false);
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    await supabase.from("bookmarks").delete().eq("id", id).eq("user_id", user.id);
  };

  if (loadingUser)
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;

  if (!user)
    return (
      <div className="flex min-h-screen items-center justify-center">
        <button
          onClick={handleSignIn}
          className="rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700 transition-colors"
        >
          Sign in with Google
        </button>
      </div>
    );

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-col sm:flex-row items-center justify-between">
        <h1 className="text-3xl font-semibold mb-4 sm:mb-0">Smart Bookmarks</h1>
        <button
          onClick={handleSignOut}
          className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-100 transition-colors"
        >
          Sign out
        </button>
      </div>

      <form onSubmit={handleAdd} className="mt-6 grid grid-cols-1 sm:grid-cols-[2fr_3fr_1fr] gap-3">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
        />
        <input
          type="text"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={adding}
          className="rounded-lg bg-blue-600 text-white px-4 py-2 hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {adding ? "Saving..." : "Save"}
        </button>
      </form>

      {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

      <div className="mt-8">
        {loadingBookmarks ? (
          <p>Loading bookmarks...</p>
        ) : bookmarks.length === 0 ? (
          <p className="text-sm text-gray-500">No bookmarks yet. Add your first one.</p>
        ) : (
          <ul className="space-y-4">
            {bookmarks.map((b) => (
              <li
                key={b.id}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white shadow-md rounded-xl p-4 sm:p-5 hover:shadow-lg transition-shadow"
              >
                <div className="mb-2 sm:mb-0">
                  <a
                    href={b.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    {b.title}
                  </a>
                  <p className="text-xs text-gray-500 break-all">{b.url}</p>
                </div>
                <button
                  onClick={() => handleDelete(b.id)}
                  className="mt-2 sm:mt-0 text-red-500 hover:text-red-700 text-sm font-medium"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
