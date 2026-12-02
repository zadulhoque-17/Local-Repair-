# Deploying LocalRepair on Netlify

The app is unchanged. These files were added so Netlify can host it:

| File | Purpose |
|------|---------|
| `netlify.toml` | Build command (`npm run build`), publish folder (`dist`), functions folder, Node 22, single-page-app fallback |
| `.npmrc` | `legacy-peer-deps=true` so `npm install` works with the project's dependency versions |
| `netlify/functions/api.mts` | The same Express API as `server.ts`, run as a Netlify Function at `/api/*` |
| `package.json` | Three added dependencies: `serverless-http`, `@netlify/blobs`, `@netlify/functions` |

## How the backend works on Netlify
- `server.ts` keeps working locally (`npm run dev`) exactly as before.
- On Netlify, the API runs from `netlify/functions/api.mts`. All routes and logic are the same.
- A function has no permanent disk, so the data that `server.ts` keeps in `database.json` is kept in Netlify Blobs. The first request seeds it from `database.json`.
- The XAMPP/PHP files (`api/*.php`, `.htaccess`, `database.sql`) are not used on Netlify.

## Deploy
Option A (Git): push this folder to GitHub, then in Netlify choose Add new project > Import from Git. The settings are read from `netlify.toml`.
Option B (CLI): `npm i -g netlify-cli`, then `netlify deploy --prod` from this folder.
