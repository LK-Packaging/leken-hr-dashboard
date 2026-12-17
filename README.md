# LEKEN HR Dashboard — People First Demo

A Vite + React demo for LEKEN PACKAGING. The landing page prioritizes applicant profiles and evidence-based strengths rather than navigation menus. The left navigation is icon-only and the visual theme uses soft pastel colors.

## What is included

- Dashboard metrics at the top, followed by ranked applicant cards.
- Applicant ranking based on documented skills, task variety, work experience, and portfolio evidence. University names and grades are explicitly excluded from ranking.
- Profile details explain why each candidate is interesting, where their strengths may fit LEKEN, and what should be verified in an interview or skills test.
- Work history is separated by employer, period, duration, employment type, and actual tasks. Internships and contracts are labelled separately from regular employment.
- Residence is shown only at neighborhood/district level where the résumé supports it. Google Maps links open directions to LEKEN PACKAGING for a live route estimate. The origin is an approximate neighborhood, not the candidate's exact home address.
- Applicant display names are aliases. Direct email addresses, phone numbers, exact house numbers, and original résumé/portfolio URLs are intentionally excluded.
- CSV export and browser-only status/note demo controls are included.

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

## Important limitations and privacy note

This is an unauthenticated public preview. Role switching only simulates role-specific views in the browser; it is not server-side authorization. Status changes and notes are temporary and are not saved to a database. The ranking is a preliminary evidence summary, not a hiring decision. Durations for year-only résumé entries are marked approximate; missing locations or work dates are not guessed.

Do not add full résumés, exact home addresses, contact details, or confidential HR notes until authentication, server-side access checks, and a private data store are implemented.
