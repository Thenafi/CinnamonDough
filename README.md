# CinnamonDough

Lightweight Vue 3 + Vite starter for a small property-listing app (views and services scaffolded). This README shows how to get the project running locally, explains the main scripts, and documents the repository layout and deployment notes.

Notes and assumptions

- This repo uses Vue 3 + Vite (see `package.json`).
- I inferred the app is a property listing/detail UI from the `src/views` files; if the project has additional backend or env requirements, add them under “Environment” below.

Prerequisites

- Node.js 18+ (LTS recommended)
- npm (bundled with Node) or an alternative package manager (yarn, pnpm)

Quick start (Windows PowerShell)

1. Install dependencies

```powershell
npm install
```

2. Run the dev server (hot module reloading)

```powershell
npm run dev
```

3. Build for production

```powershell
npm run build
```

4. Preview the production build locally

```powershell
npm run preview
```

Available npm scripts

- `dev` — start Vite dev server
- `build` — produce a production build
- `preview` — locally preview the built app

Project structure (high level)

- `index.html` — app entry HTML
- `src/main.js` — app bootstrap and router mounting
- `src/App.vue` — root component
- `src/style.css` — global styles
- `src/components/` — reusable Vue components
- `src/views/` — page-level views (Login, PropertiesList, PropertyDetail, PropertyDetailNew)
- `src/router/` — router configuration (`index.ts`)
- `src/services/api.ts` — small API/service wrapper for HTTP calls
- `src/types/` — TypeScript types and shared interfaces
- `public/` — static assets served as-is

Working with the code

- Components use Single File Components (SFC) and the Vue 3 `<script setup>` style.
- Router is configured in `src/router/index.ts` — add routes here to register new views.
- Add API calls to `src/services/api.ts`; currently this is a thin wrapper (if you extend it, consider centralizing base URL and error handling).

Environment / Configuration

- No `.env` files are present by default. If you need environment variables, create an `.env` or `.env.local` and add them to `vite.config.js` or `src/services/api.ts` as needed.

Deployment

- This project contains a `vercel.json` file — it should deploy to Vercel out of the box. On Vercel, set the build command to `npm run build` and the output directory to `dist` (Vite default).

Testing & linting

- There are no test or lint scripts currently. Consider adding ESLint + Prettier and a small test runner (Vitest or Jest) as next steps.

Small tips

- If TypeScript support is needed, add tsconfig and rename files to `.ts` / `.vue` with lang="ts".
- For API mocking during development, consider using MSW (Mock Service Worker) to avoid coupling to a backend.

Contributing

- Open a branch for your feature/fix, add a descriptive commit message, and open a pull request. Keep changes small and focused.

License

- No license file is included in this repository. Add one (for example, `LICENSE` with MIT) if you want to open-source the project.

Contact

- If you want me to expand this README with architecture diagrams, CI/CD steps, or add linting/tests, tell me what you'd like and I'll implement them.

---

Requirements coverage

- Add a proper README — Done (`README.md` replaced with this comprehensive guide)

Completion summary

- Updated `README.md` with setup instructions, script descriptions, project layout, deployment notes, and next-step suggestions.
