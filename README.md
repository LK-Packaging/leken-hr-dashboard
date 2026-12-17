# LEKEN HR Dashboard — Demo

A fresh Vite + React demo for LEKEN PACKAGING HR. The eight applicant records are based on the application emails reviewed for the Junior Graphic Designer opening. Candidate display names are fictional aliases; direct email addresses, phone numbers, and original resume/portfolio links are intentionally excluded from this public demo.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Cloudflare Worker deployment

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Root directory: `/`
- Vite output directory: `dist`

The included `wrangler.toml` serves the built `dist` assets as a single-page app.

## Important security note

This is an unauthenticated public preview. Role switching only simulates role-specific views in the browser. It is not server-side authorization. Do not add real contact details, resumes, or confidential HR notes until authentication, server-side access checks, and a private data store are implemented.
