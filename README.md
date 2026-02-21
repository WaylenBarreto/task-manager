# Task Mate

A mobile-first task management app with calendar view and deadlines. White and violet theme, designed for mobile deployment.

## Features

- **Calendar view** – Navigate months, tap dates to see tasks
- **Tasks with deadlines** – Set date and time for each task
- **Complete/Incomplete** – Toggle tasks with a tap
- **Persistent storage** – Tasks saved locally in the browser

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173 (or use `npm run dev -- --host` to test on your phone via the same network).

## Deploy as mobile app

### Option 1: PWA (Progressive Web App)

1. Build: `npm run build`
2. Deploy the `dist` folder to any static host (Vercel, Netlify, GitHub Pages)
3. On mobile Safari/Chrome, use "Add to Home Screen" to install as an app

### Option 2: Native app (Capacitor)

```bash
npm run build
npx cap add android   # or ios
npx cap sync
npx cap open android  # opens Android Studio
```

Then build and publish via Google Play / App Store.

## Tech stack

- React + Vite
- date-fns
- CSS (white & violet theme)
