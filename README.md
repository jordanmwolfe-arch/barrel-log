# Barrel Log

Track rifle barrel life: load data, range sessions (round counts), and cleanings — all stored locally in your browser.

## Run it

```bash
npm install
npm run dev
```

Then open the printed `localhost` URL. On your phone, run `npm run dev -- --host` and open `http://<your-computer's-LAN-IP>:5173` from your phone's browser (same Wi-Fi network) — you can then "Add to Home Screen" for an app-like icon.

## Build for deployment

```bash
npm run build
```

Outputs a static site in `dist/` that can be hosted anywhere (Netlify, Vercel, GitHub Pages, etc.) or opened locally. It's an installable PWA, so once hosted, "Add to Home Screen" on Android/iOS gives it a real app icon and full-screen launch.

## Data

Everything is stored in the browser's local storage on the device you're using — nothing is sent to a server. Use the **Export** button on the home screen regularly to save a backup JSON file, and **Import** to restore it (e.g. after clearing browser data or moving to a new device).

## Home Gym Planner (`/gym`)

`public/gym/` is a separate, self-contained page (plain HTML, no build step) that is deployed with this site at `/gym`. It has its own manifest, icons and service worker, and keeps its data in the browser under its own keys (`s140`, `s140log`), apart from Barrel Log's. The Barrel Log service worker is told to ignore `/gym` in `vite.config.ts`.

## Notes for future mobile app work

This is a plain React + Vite web app on purpose, so it can later be wrapped with [Capacitor](https://capacitorjs.com/) to ship as a real Android/iOS app store build without a rewrite — the UI and data layer won't need to change.
