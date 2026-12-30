# Bike Fast — Bicycles & Accessories Showroom

Bilingual (English / Arabic) showroom for Bike Fast, built with React, Vite and Tailwind CSS,
deployed as a static site on GitHub Pages.

## Features

- Bikes and accessories catalog with prices in EGP, specs and filters
- **Order via WhatsApp** — when a customer confirms an order, WhatsApp opens to the shop number
  with a ready-written message (product, quantity, total, customer name/phone/address, notes).
  The customer only taps **Send**. Uses plain `https://wa.me` links — no WhatsApp Business API,
  no Meta developer account.
- Hidden admin panel at **`<site-url>/admin`** (no link anywhere on the site), password-only login
  backed by Firebase Authentication + Firestore security rules (`firestore.rules`).

## Run locally

```bash
npm install
npm run dev
```

## Deploy (GitHub Pages)

Every push to `main` builds and deploys automatically via `.github/workflows/deploy.yml`.

One-time setup: **Repo → Settings → Pages → Build and deployment → Source: GitHub Actions**.

Site URL: `https://bike-fast.store/` — admin: `https://bike-fast.store/admin`

The build reads the site address from the Pages settings. After changing the custom domain, re-run the
latest workflow in the **Actions** tab so the site is rebuilt for the new address.

## Configuration

| What | Where |
| --- | --- |
| Shop phone / WhatsApp number | `src/data/catalog.ts` → `SHOP_CONTACT.phone` / `SHOP_CONTACT.whatsapp` (international format, digits only, e.g. `201012345678`) |
| Products | Admin panel (`/admin`), stored in Firestore. `PRODUCTS` in `src/data/catalog.ts` only supplies detailed specs for the original samples |
| Admin account | `src/lib/firebase.ts` → `ADMIN_EMAIL` and `firestore.rules` → `isAdmin()` |
| Firebase project | `firebase-applet-config.json` |

### Firebase setup (one time)

1. **Authentication → Sign-in method →** enable **Email/Password**.
2. **Authentication → Users → Add user:** email `admin@bikefast.shop`, password = the admin password.
   To change the password later, use the user's menu (⋮) → Reset password, or delete and re-add the user.
3. **Firestore Database → Create database** (production mode).
4. **Firestore Database → Rules:** paste the contents of `firestore.rules` and click **Publish**.
   Do this again whenever `firestore.rules` changes.

Product photos uploaded in the admin panel are shrunk in the browser and stored in Firestore
(`productImages`), so the paid Firebase Storage plan is not needed.
