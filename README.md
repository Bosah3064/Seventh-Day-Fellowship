# Seventh Day Fellowship – Design & Media Portal

A full-featured church media management and automated poster-generation web application built for **Seventh Day Fellowship**, combining Canva-style visual editing with structured Sabbath programme, Divine Service, devotional, announcement, appreciation, and outreach reporting workflows.

## Key Capabilities

- **Official Brand System**: Uses the official Seventh Day Fellowship logo (`/assets/sdf-logo.jpg`, Worship • Grow • Serve) and expanded multi-color themes (Royal Blue & Silver, Deep Navy & Gold, Sky Prayer, Emerald Revival, Imperial Burgundy, Broadcast Teal, and Ivory).
- **15 Distinct Professional Templates**: Including the **Combined Sabbath Programme (Morning Manna → Sabbath School → Lesson Study → Announcements → Divine Service → Garden of Prayer → Music)**, Divine Service, Sabbath Announcements, SDA Mission Reading, Mentorship Program Meeting, Silver Laurel Vote of Thanks, Week of Prayer (Sky Azure & Emerald Revival), Morning Manna, Lesson Discussion, and TikTok Live & Outreach Report.
- **TikTok Live & WhatsApp Status Ready**: Dedicated `1080×1920` vertical presets for **TikTok Vertical (9:16)** and **WhatsApp Status (9:16)** alongside Portrait `4:5`, Square `1:1`, Landscape `16:9`, and Custom sizes, with `@SeventhDayFellowship` TikTok Live branding.
- **Unlimited Custom Fields Everywhere**: Every single poster form includes an **Additional Custom Fields** builder so users can add, label, value, reorder, and place extra fields (`Top Header Badge`, `Body Info Card`, or `Bottom Footer Pill`) across any poster.
- **Supabase & Firebase Ready**: Supports **Supabase** (`Auth`, `PostgreSQL`, `Storage` via `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`) as well as Firebase fallback and Local Demo Mode.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Framer Motion
- **Backend**: Supabase (`@supabase/supabase-js`: Auth, PostgreSQL + RLS, Storage bucket `sdf-media`) or Firebase fallback
- **Poster Export**: HTML/CSS + SVG rendering, `html-to-image`, `jsPDF`
- **Testing**: Vitest

---

## Installation

```bash
npm install
```

## Supabase Setup & Environment Variables

1. In `.env`, provide only your public browser-safe credentials (never put `service_role` keys in client `.env` or frontend code):

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_public_anon_key
```

2. Open your **Supabase Dashboard → SQL Editor** and run [supabase/schema.sql](supabase/schema.sql) to create the tables (`portal_users`, `church_settings`, `templates`, `designs`, `media_items`, `activities`), Row Level Security (RLS) policies, and `sdf-media` Storage bucket policies.
3. Promote your initial administrator in `portal_users` (`role = 'ADMIN'`), after which they can manage users, templates, and official church branding inside the portal.

---

## Running Locally

```bash
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5173`).

If `.env` is empty, the login screen provides one-click **Demo Mode** role access (**Admin**, **Media Team**, **Viewer**) with clearly marked sample data.

## Running Tests

```bash
npm test
```

## Building for Production

```bash
npm run build
```

Outputs optimized static assets to `dist/`.

## Deployment

Deploy `dist/` to **Firebase Hosting**, **Vercel**, or **Netlify**, making sure the `VITE_FIREBASE_*` environment variables are configured in your hosting provider's dashboard.
