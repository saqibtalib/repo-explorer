# Repo Explorer

A small Vue 3 app to search GitHub repositories and view repo details.

## Tech Stack

- Vue 3 + TypeScript (strict)
- Vite
- Vue Router
- Pinia
- Vuetify
- Vitest + Vue Test Utils

## Features

- Search repositories with debounce and load more
- Repo detail view with stars, forks, issues, language, and recent commits
- Handles loading, empty, network error, and rate-limit states
- Search query is kept in URL (`?q=...`)
- 404 page for unknown routes
- Small UX touches:
  - quick suggestion chips (`vue`, `react`, `vite`)
  - clear input resets results immediately
  - scroll-to-top button on long result lists
  - clickable repo title and commit SHA links

## Local Setup

```sh
npm install
npm run dev
```

Open `http://localhost:5173`.

## Environment Variables

Create `.env` in project root:

```env
VITE_GITHUB_TOKEN=
```

`VITE_GITHUB_TOKEN` is optional, but recommended (higher GitHub API limits).
The app still works without a token, but GitHub rate limits are lower.

## Scripts

- `npm run dev` - start dev server
- `npm run build` - type-check and production build
- `npm run test:unit` - run unit tests
- `npm run lint` - run lint checks

## Routes

- `/` - repository search
- `/repo/:owner/:name` - repository detail
- `/:pathMatch(.*)*` - not found page

## Tests

- Formatting helpers
- Debounce composable
- GitHub rate-limit/header helpers
- Basic component/view checks (including `RepoCard`)

## Notes

- This is a frontend-only app (no backend).
- GitHub rate limits differ by endpoint/resource (for example, search vs core API).

## AI Usage

AI assistance was used for implementation support, test scaffolding, and editing help.
All final code decisions, updates, and reviews were done by me
