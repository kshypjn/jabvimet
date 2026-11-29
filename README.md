# Jash & Vitika — 3D wedding invite

Eight little isometric "venue" rooms, one per function. Guests swipe the venue (or the card) to walk from one celebration to the next, and tap things in each room for small surprises.

## Edit the details
All text, times, venues and map searches live in **`src/data.js`**. Each room's 3D model is in `src/rooms/<id>.js`.

## Run locally
```bash
source ~/.nvm/nvm.sh && nvm use 22
npm install
npm run dev          # http://localhost:5173
```
Handy URLs: `/?nointro&room=3` skips the intro and opens a room; `/#sangeet` deep-links a function.

## Deploy to Vercel
Vercel auto-detects Vite (build `npm run build`, output `dist`).
```bash
npx vercel          # first time: link/create the project
npx vercel --prod   # publish
```
Or push to GitHub and import the repo in the Vercel dashboard. Add a custom domain under Project → Settings → Domains.

`public/og.jpg` is the WhatsApp/link preview image. After deploying, change `og:image` in `index.html` to the full URL (e.g. `https://your-domain/og.jpg`). WhatsApp needs an absolute URL.
# jabvimet
