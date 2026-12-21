# Bike Fast — Bicycles & Accessories Showroom

Bilingual (English / Arabic) showroom for Bike Fast, built with React, Vite and Tailwind CSS,
deployed as a static site on GitHub Pages.

## Features

- Bikes and accessories catalog with prices in EGP, specs and filters
- **Order via WhatsApp** — when a customer confirms an order, WhatsApp opens to the shop number
  with a ready-written message (product, quantity, total, customer name/phone/address, notes).
  The customer only taps **Send**. Uses plain `https://wa.me` links — no WhatsApp Business API,
  no Meta developer account.
- Hidden admin panel at **`<site-url>/admin`** (no link anywhere on the site), protected by
  Google sign-in + Firestore security rules (`firestore.rules`).

## Run locally

```bash
npm install
npm run dev
```

## Deploy (GitHub Pages)

Every push to `main` builds and deploys automatically via `.github/workflows/deploy.yml`.

One-time setup: **Repo → Settings → Pages → Build and deployment → Source: GitHub Actions**.

Site URL: `https://<github-user>.github.io/bike-fast/` — admin: `https://<github-user>.github.io/bike-fast/admin`

## Configuration

| What | Where |
| --- | --- |
| Shop phone / WhatsApp number | `src/data/catalog.ts` → `SHOP_CONTACT.phone` / `SHOP_CONTACT.whatsapp` (international format, digits only, e.g. `201012345678`) |
| Built-in products | `src/data/catalog.ts` → `PRODUCTS` |
| Admin Google account | `src/lib/firebase.ts` → `PRIMARY_ADMIN_EMAIL` and `firestore.rules` → `isAdmin()` |
| Firebase project | `firebase-applet-config.json` |

### Admin sign-in on GitHub Pages

Google sign-in only works on domains allowed by Firebase. In the Firebase Console for the project in
`firebase-applet-config.json`, add `<github-user>.github.io` under
**Authentication → Settings → Authorized domains**.
