# Vaultmark - Premium Real-time Bookmarking

Vaultmark is a high-performance, real-time bookmarking application built with the modern web stack. It features secure Google OAuth, private data storage, and instant synchronization across multiple devices and tabs.

## 🚀 Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: PostgreSQL (via Supabase)
- **ORM**: Drizzle ORM
- **Authentication**: Supabase Auth (Google OAuth)
- **Real-time**: Supabase Postgres Changes (Real-time)
- **Styling**: Tailwind CSS 4

---

## 🛠️ Challenges & Solutions

### 1. The Next.js 16 Migration (Middleware to Proxy)

**Challenge:** Initially, the application used the standard `middleware.ts` file. However, Next.js 16 introduced a breaking deprecation warning and eventual requirement to rename this to `proxy.ts`. Furthermore, the exported function had to be named exactly `proxy`.
**Solution:** Renamed `src/middleware.ts` to `src/proxy.ts` and updated the exported function from `middleware` to `proxy`. This ensured the app remained compatible with the latest Next.js 16 features and avoided runtime errors.

### 2. Database Connectivity (IPv4 Restriction & DNS)

**Challenge:** Connecting to the direct Supabase database address (`db.[project-id].supabase.co`) resulted in an `ENOTFOUND` error. This is often because many modern networks (and new Supabase projects) prefer IPv6 or require a pooler for IPv4 connectivity.
**Solution:** Switched the connection string in `.env` to the **Supabase Session Pooler** address (`aws-1-ap-northeast-2.pooler.supabase.com:6543`) and appended `?pgbouncer=true`. This resolved the DNS resolution issues and provided a more stable connection for serverless functions.

### 3. Two-Table Schema Hierarchy

**Challenge:** Moving beyond a single-table layout to a more robust `users` + `bookmarks` structure while maintaining Supabase Auth as the source of truth.
**Solution:** Refactored the schema to include a `public.users` table. We implemented an "Upsert on Login" pattern in `src/app/auth/callback/route.ts`. Whenever a user logs in via Google, their profile (name, email, avatar) is automatically synced/updated in our `users` table. The `bookmarks` table now uses a strict Foreign Key relationship with `ON DELETE CASCADE`, ensuring data integrity.

### 4. Real-time Synchronization Across Tabs

**Challenge:** Users expected their bookmarks to update instantly across all open tabs without a page refresh when adding or deleting items.
**Solution:** Integrated Supabase's Realtime engine. The `BookmarkList` component subscribes to the `postgres_changes` event for the `bookmarks` table, filtered by the current user's ID. This allows the client-side state to update immediately whenever the database changes, regardless of where the action originated.

### 5. Google OAuth Setup & Redirects

**Challenge:** Encountered `Unsupported provider` errors during initial testing because the Google provider wasn't enabled in the Supabase dashboard, and the callback URLs were mismatched.
**Solution:** Enabled Google Auth in the Supabase Dashboard, configured the Client ID/Secret from Google Cloud Console, and ensured the "Authorized Redirect URI" was explicitly set to `https://[project-id].supabase.co/auth/v1/callback`.

---

## 📦 Getting Started

### 1. Prerequisites

- A Supabase Project
- Google Cloud Console OAuth Credentials

### 2. Environment Variables

Create a `.env.local` file with the following:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
DATABASE_URL=your_session_pooler_url (include ?pgbouncer=true)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Installation & Database Push

```bash
npm install
npx drizzle-kit push
```

### 4. Run Development Server

```bash
npm run dev
```

## 🔒 Security (RLS)

Ensure you run the following SQL in your Supabase Editor to secure your data:

```sql
alter table bookmarks enable row level security;
create policy "Users can only see their own bookmarks" on bookmarks for select using (auth.uid() = user_id);
create policy "Users can only insert their own bookmarks" on bookmarks for insert with check (auth.uid() = user_id);
create policy "Users can only delete their own bookmarks" on bookmarks for delete using (auth.uid() = user_id);
```
