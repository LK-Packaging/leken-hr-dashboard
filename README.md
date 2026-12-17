# LEKEN HR Dashboard

React + Vite dashboard deployed as a Cloudflare Worker with static assets.

## Requirements
- Node.js 20 or newer
- npm
- Cloudflare account with Workers deploy permission

## Local development
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```
The generated website is in `dist/`.

## Deploy to Cloudflare Workers
Authenticate Wrangler once:
```bash
npx wrangler login
```
Then deploy:
```bash
npm run deploy
```

## Cloudflare Workers Builds settings
- Root directory: `/`
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

`wrangler.toml` configures the Worker to serve the generated `dist` directory.

## Important privacy note
The included candidate records are anonymized starter/demo records. Do not add real applicant contact details, resumes, or private notes to a publicly accessible deployment. Restrict the Worker using Cloudflare Access before adding real applicant data. HR notes and status edits in this starter version are stored in the current browser's localStorage only; they do not sync between HR users.
