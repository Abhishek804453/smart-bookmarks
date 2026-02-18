# Smart Bookmarks

Smart Bookmarks is a simple, private bookmark manager built with Next.js 16 (App Router, TypeScript), Supabase, and Tailwind CSS v4.

Each user signs in only with Google, can add, view, and delete their own bookmarks, and see changes in real-time across devices using Supabase Realtime. The app is ready to be deployed to Vercel.

---

## Tech Stack
- Next.js 16 (App Router, TypeScript)
- Supabase
  - Google OAuth authentication
  - Postgres database (managed via Supabase Table Editor)
  - Realtime updates
- Tailwind CSS v4

---

## Project Structure
- `src/app/layout.tsx` – Root layout, global styling, and metadata
- `src/app/page.tsx` – Main UI
  - Google sign-in / sign-out
  - Add bookmark form (title + URL)
  - List of current user’s bookmarks
  - Delete bookmark button (per bookmark)
  - Realtime updates via Supabase channel
- `src/lib/supabaseClient.ts` – Client-side Supabase singleton
- `.env.local.example` – Example environment variables

---

## Supabase Setup

### 1. Create a Supabase Project
- Go to Supabase and create a new project
- Note:
  - **Project URL**
  - **Anon public key**
  - **Service role key**

### 2. Enable Google OAuth
- Dashboard → Authentication → Providers → Google
- Enable Google
- Set redirect URLs:
  - Local: `http://localhost:3000`
  - Production: `https://smart-bookmarks-kappa.vercel.app`
- Save changes

### 3. Create the `bookmarks` Table
- Use Table Editor in Supabase
- Columns:
  - `id` – bigint, primary key, auto-generated
  - `user_id` – uuid, references auth.users.id
  - `title` – text
  - `url` – text
  - `created_at` – timestamp with timezone, default `now()`
- Enable Row Level Security (RLS)

### 4. Add RLS Policies
```sql
-- View own bookmarks
create policy "Users can only view their own bookmarks"
on public.bookmarks
for select
using (auth.uid() = user_id);

-- Insert bookmarks
create policy "Users can only insert their own bookmarks"
on public.bookmarks
for insert
with check (auth.uid() = user_id);

-- Delete bookmarks
create policy "Users can only delete their own bookmarks"
on public.bookmarks
for delete
using (auth.uid() = user_id);
5. Enable Realtime
Database → Replication → Realtime

Enable for public schema or specifically for bookmarks table

Environment Variables
Copy .env.local.example to .env.local:

cp .env.local.example .env.local
Set your credentials (locally and in Vercel):

# Frontend Supabase URL
NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-project-url

# Frontend safe / anon key
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

# Backend / admin key (server-only)
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# Site URL for OAuth redirects
NEXT_PUBLIC_SITE_URL=https://smart-bookmarks-kappa.vercel.app
Important: Do not commit real service role keys to GitHub. Use placeholders in .env.example.

Running the App Locally
npm install
npm run dev
Open http://localhost:3000 in browser

Click “Sign in with Google” if not signed in

Add bookmarks (title + URL)

View your own bookmarks

Delete bookmarks

Real-time updates across tabs/devices

Deployment to Vercel
Push to GitHub:

git init
git add .
git commit -m "Initial Smart Bookmarks implementation"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/smart-bookmarks.git
git push -u origin main
Create a new project on Vercel

Import GitHub repo → auto-detect Next.js project

Set environment variables in Vercel:

NEXT_PUBLIC_SUPABASE_URL

NEXT_PUBLIC_SUPABASE_ANON_KEY

SUPABASE_SERVICE_ROLE_KEY

NEXT_PUBLIC_SITE_URL

Deploy → get live URL : https://smart-bookmarks-kappa.vercel.app

Challenges & Solutions
Real-time Updates Not Working

Problem: Changes weren’t reflecting across tabs

Solution: Enabled Supabase Realtime, filtered by user_id, cleaned up subscription on unmount

Row Level Security (RLS)

Problem: Users could see all bookmarks

Solution: Added RLS policies so users can only SELECT, INSERT, DELETE their own bookmarks

Google OAuth Redirect Issues

Problem: Redirect errors after login

Solution: Whitelisted localhost and Vercel URL in Supabase + Google Cloud Console

Environment Variables in Production

Problem: Missing Supabase env variables

Solution: Added variables in Vercel dashboard with NEXT_PUBLIC_ prefix

TypeScript bigint ID Issues

Problem: Type mismatch between DB and TS

Solution: Defined bookmark id as string

URL Validation

Problem: Invalid URLs causing broken links

Solution: Prepended https:// if missing and validated using URL constructor

What to Submit
Live Vercel URL: https://smart-bookmarks-kappa.vercel.app

Public GitHub repository URL : https://github.com/Abhishek804453/smart-bookmarks

README.txt (this file)
