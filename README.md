# mydaughterstalk

My Daughter's Talk — admin + public site (React 19, Vite, Tailwind) with a Google Apps Script backend.

## Structure
- `mdt-react/` — Vite + React 19 frontend (Admin page, public pages, API client)
- `google-apps-script/Code.gs` — Sheets-backed backend (Deploy as Web App)

## Key files
- `mdt-react/src/lib/api.ts` — Apps Script caller (bootstrap, feedback, posts, events, images, etc.)
- `mdt-react/google-apps-script/Code.gs` — Backend logic (feedback privacy, image upload, access codes, etc.)
- `mdt-react/.env.example` — Example env vars (copy to `.env.local` and fill in)
- `mdt-react/.gitignore` — Excludes `node_modules`, `dist`, `.env.local`, secrets
