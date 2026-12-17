# LEKEN HR Dashboard — Role-based access

## Stack
- React + Vite
- Cloudflare Worker + Static Assets
- Cloudflare Access identity header for authentication

## Build and deploy
```bash
npm install
npm run build
npx wrangler deploy
```

Cloudflare Worker settings:
- Build command: `npm run build`
- Build output directory: `dist`
- Deploy command: `npx wrangler deploy`
- Root directory: `/`

## Required security setup
1. Create a Cloudflare Access Self-hosted application covering the exact hostname used by the dashboard. Protect every path (`/*`).
2. Do not leave an unprotected `workers.dev` hostname reachable if Access only protects a custom domain. Either protect that hostname too or disable the workers.dev subdomain and use the protected custom hostname.
3. In Worker > Settings > Variables and Secrets, add comma-separated email lists. Use lowercase email addresses:
   - `SUPER_ADMIN_EMAILS`
   - `EXECUTIVE_EMAILS`
   - `HR_MANAGER_EMAILS`
   - `RECRUITER_EMAILS`
   - `INTERVIEWER_EMAILS`
   - `VIEWER_EMAILS`
4. Deploy again after setting variables.
5. Assign each email to exactly one role. The Worker resolves the first matching role in this order: Super Admin, Executive, HR Manager, Recruiter, Interviewer, Viewer.

## Roles
- Super Admin: all pages and permissions.
- Executive: dashboard, candidate list, CSV export, user/role overview.
- HR Manager: dashboard, candidates, edit candidate status/notes, user/role overview.
- Recruiter: dashboard, candidates, edit candidate status/notes.
- Interviewer: dashboard and read-only candidate access.
- Viewer: dashboard and read-only candidate access.

## Important limitations before real applicant data
- The Worker checks the Cloudflare Access email header and rejects unknown emails. This is only secure when Cloudflare Access protects **every hostname** reaching the Worker. A directly reachable unprotected workers.dev hostname could bypass Access; protect it or disable it.
- The role page is a read-only overview. Role assignments are configured by Super Admin in Worker environment variables, not edited in the browser.
- Candidate data is demo data. Candidate edits are currently stored in browser LocalStorage and do not synchronize between HR users. For shared production use, implement Cloudflare D1 and authenticated API endpoints with per-request permission checks before importing real candidate data.
- Do not commit resumes, phone numbers, emails, or other applicant personal data into a public repository or static assets.
