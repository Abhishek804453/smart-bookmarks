# Smart Bookmarks

**Smart Bookmarks** is a simple, private bookmark manager built with **Next.js 16 (App Router, TypeScript)**, **Supabase**, and **Tailwind CSS v4**.

Each user signs in **only with Google**, can **add, view, and delete** their own bookmarks, and see changes in **real-time across devices** using Supabase Realtime. The app is ready to be deployed to **Vercel**.

---

## Tech Stack

* **Next.js 16** (App Router, TypeScript)
* **Supabase**

  * Google OAuth authentication
  * Postgres database (managed via Supabase Table Editor)
  * Realtime updates
* **Tailwind CSS v4**

---

## Project Structure

* `src/app/layout.tsx` – Root layout, global styling, and metadata.
* `src/app/page.tsx` – Main Smart Bookmarks UI:

  * Google sign-in / sign-out
  * Add bookmark form (title + URL)
  * List of current user’s bookmarks
  * Delete bookmark button (per bookmark)
  * Realtime updates via Supabase channel
* `src/lib/supabaseClient.ts` – Client-side Supabase singleton
* `.env.local.example` – Example environment variables

---

## Supabase Setup

### 1. Create a Supabase Project

* Go to [Supabase](https://supabase.com), create a project, and note:

  * **Project URL**
  * **Anon public key**

### 2. Enable Google OAuth

* Dashboard → **Authentication → Providers → Google**
* Enable Google and set redirect URLs:

  * `http://localhost:3000` (local dev)
  * `https://YOUR_VERCEL_DOMAIN` (production)
* Save changes

### 3. Create the `bookmarks` Table

* Use the **Table Editor** in Supabase (no SQL needed)
* Columns:

  * `id` – bigint, primary key, auto-generated
  * `user_id` – uuid, references `auth.users.id`
  * `title` – text
  * `url` – text
  * `created_at` – timestamp with timezone, default now()
* Enable **Row Level Security (RLS)**
* Add policies:

  * Users can only view their own bookmarks
  * Users can only insert their own bookmarks
  * Users can only delete their own bookmarks

### 4. Enable Realtime

* Database → Replication → Realtime
* Enable Realtime for the `public` schema or specifically for the `bookmarks` table

---

## Environment Variables

Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

Set your Supabase credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> These variables are required both locally and in Vercel.

---

## Running the App Locally

1. Install dependencies:

```bash
npm install
```

2. Start the dev server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

* If not signed in → “Sign in with Google” button appears
* After signing in:

  * Add bookmarks (title + URL)
  * View your own bookmarks
  * Delete bookmarks
  * Real-time updates across tabs/devices

---

## Deployment to Vercel

1. Push to GitHub:

```bash
git init
git add .
git commit -m "Initial Smart Bookmarks implementation"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/smart-bookmarks.git
git push -u origin main
```

2. Create a new project on Vercel

* Import GitHub repo → auto-detects Next.js project

3. Set environment variables in Vercel:

* `NEXT_PUBLIC_SUPABASE_URL`
* `NEXT_PUBLIC_SUPABASE_ANON_KEY`

4. Deploy → get live URL, e.g., `https://smart-bookmarks-yourname.vercel.app`

---

## Challenges & Solutions

### 1. Real-time Updates Not Working

**Problem:** Changes weren’t reflecting across tabs.
**Solution:** Enabled Supabase Realtime, filtered by `user_id`, and cleaned up subscription on unmount.

### 2. Row Level Security (RLS)

**Problem:** Users could see all bookmarks.
**Solution:** Added RLS policies so users can only SELECT, INSERT, DELETE their own bookmarks.

### 3. Google OAuth Redirect Issues

**Problem:** Redirect errors after login.
**Solution:** Whitelisted localhost and Vercel URL in Supabase + Google Cloud Console.

### 4. Environment Variables in Production

**Problem:** Missing Supabase env variables.
**Solution:** Added variables in Vercel dashboard with `NEXT_PUBLIC_` prefix.

### 5. TypeScript bigint ID Issues

**Problem:** Type mismatch between DB and TS.
**Solution:** Defined bookmark `id` as `string`.

### 6. URL Validation

**Problem:** Invalid URLs causing broken links.
**Solution:** Prepended `https://` if missing and validated using `URL` constructor.

---

## What to Submit

* **Live Vercel URL** of your deployed Smart Bookmarks app.
* **Public GitHub repository URL** containing this project.
* This **README.txt** (already included in the repo).
