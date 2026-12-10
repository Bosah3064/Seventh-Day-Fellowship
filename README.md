# Seventh Day Fellowship – Design & Media Portal

A full-featured church media management and automated poster-generation web application built for **Seventh Day Fellowship**, combining Canva-style visual editing with structured Sabbath programme, Divine Service, devotional, announcement, appreciation, and outreach reporting workflows.

## Key Capabilities

- **Official Brand System**: Uses the official Seventh Day Fellowship logo (`/assets/sdf-logo.jpg`, Worship • Grow • Serve) and 16 editable color/background themes, including Royal Blue & Silver, Emerald Revival, Imperial Burgundy, Aurora Violet, Rose Blush, Copper Sunset, Ocean Jade, and Lavender Cloud.
- **112+ Editable Professional Templates**: Includes a luxury collection across all 13 poster categories, pastor-profile spotlights, youth/social designs, and Thanksgiving food galleries with uploadable real item photos, plus spotlight, bento, and timeline layouts.
- **Batch Poster Studio**: Select multiple templates from one category, enter shared event details once, review every variation, apply a coordinated color/background theme, and download all full-resolution PNGs in one ZIP.
- **TikTok Live & WhatsApp Status Ready**: Dedicated `1080×1920` vertical presets for **TikTok Vertical (9:16)** and **WhatsApp Status (9:16)** alongside Portrait `4:5`, Square `1:1`, Landscape `16:9`, and Custom sizes, with `@SeventhDayFellowship` TikTok Live branding.
- **High-Quality Downloads & Resumable Drafts**: Downloads default to a sharp, aspect-preserving 2× render; drafts remain editable from Saved Designs and can be finalized or exported later. Poster photos receive subtle, non-destructive color and contrast polish.
- **Editable Divine Service Music**: Hymnal references and song titles are separate editable fields; song titles remain available on every service-item row, independent of its label.
- **Non-Destructive Background Removal**: Background-removed images are saved as separate copies, while the original media asset is preserved. Cutouts are composited onto the source image at high resolution.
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
