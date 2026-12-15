# AniFrame

Personal anime TV-series tracker built with React, TypeScript, and Vite. Your collection stays in this browser; anime search, details, artwork, and discovery feeds come from TMDb through the Cloudflare Worker proxy.

## Features

- Track series as Plan to watch, Watching, On hold, Completed, or Dropped
- Record the current season, episode, and individual watched episodes, with an option to mark earlier episodes too
- Search series and browse anime by popularity, rating, genre, or air date
- Series details, voice cast, trailers, and related series
- Upcoming-air-date agenda for planned and currently watched series, plus series-focused insights
- Import/export collection backups
- Installable PWA with offline app shell

## Local development

Requires Node.js 20+ and npm.

```bash
npm ci
npm run dev
```

Run `npm run check` for typecheck, lint, tests, privacy validation, and production build.

## Deploy to GitHub Pages

The Vite base path is relative, so GitHub Pages can host this project at `https://marteros.github.io/AniFrame/`. Enable GitHub Pages with GitHub Actions, then pushes to `main` deploy automatically.

## TMDb and Cloudflare Worker

The browser sends TMDb requests through `https://aniframe-proxy.levonmarteros.workers.dev/3`. The Worker only allows TV/anime-related TMDb routes and injects the `TMDB_TOKEN` secret. Deploy the Worker after changing its allowlist so the episode and season endpoint is available in production.

To deploy the separate Worker, authenticate Wrangler with Cloudflare, set its secret with `npx wrangler secret put TMDB_TOKEN --config worker/wrangler.toml`, then run `npm run worker:deploy`. Set `ALLOWED_ORIGINS` only if you need to restrict the default app and local-development origins.

AniFrame uses TMDb but is not endorsed or certified by TMDb.

Older entries are migrated when loaded: Seen becomes Completed and Watchlist becomes Plan to watch. Trakt integration has been removed; old Trakt credentials are cleared from local storage on launch.

## Privacy and data

The collection is stored in this browser's local storage. Export a backup before clearing browser data. See [PRIVACY.md](PRIVACY.md) or [the hosted privacy page](public/privacy.html).

## Project structure

- `src/app/`: app shell, navigation, collection and details flows
- `src/features/`: collection, discovery, details, agenda, insights, settings
- `src/services/`: local storage, TMDb, backup, sharing, theme
- `src/styles/`: application styles and design tokens
- `worker/`: Cloudflare Worker proxy and Wrangler config
