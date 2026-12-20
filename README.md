# ClipForm

Workout clip vault and gym tracker. Save videos from TikTok, Instagram, Facebook, YouTube and RedNote by body part, mark the relevant section, play it in-app on loop, and log sets/reps/weight per routine.

Design: Stitch "ClipForm Design System" (Space Grotesk / Instrument Sans / Space Mono, terracotta #9B2F00 + teal #006A63 on #FFF8F5).

## Run
Static site — host on GitHub Pages (Settings → Pages → Deploy from branch `main` / root). Data is stored on the device (localStorage + IndexedDB); use Progress → backup icon to export/restore.

## Rebuild CSS
`npx tailwindcss@3.4.17 -c tailwind.config.js -i src.css -o app.css --minify`
