# SAMORA Business AI Manager — Developer Runbook

## Local development
1. Use a Node.js version compatible with the repository's Next.js 14 toolchain.
2. Copy `.env.example` to `.env.local`.
3. Generate a unique signing secret (minimum 32 characters) and set `SESSION_SECRET`.
4. Keep the current SQLite database configuration for the existing storefront until the planned PostgreSQL migration is tested.
5. Install dependencies with the repository's package manager and run `npm run dev`.
6. Never put provider secrets in client components or variables prefixed with `NEXT_PUBLIC_`.

## Branching and releases
- Feature branch: `feat/samora-business-ai-manager`.
- Main remains the production storefront branch.
- Use Vercel Preview deployments for feature validation.
- Do not merge or promote to production until checks, migration/backup plan, and owner review pass.

## Safety defaults
- External publishing starts disabled/draft-only.
- AI customer replies start in suggestion mode; enable only explicitly approved low-risk intents.
- Refunds, cancellations, discounts, payment issues, account/security changes, and complaints are escalated for human approval.
- Webhooks must be verified and idempotent.
- Never log access tokens, full credentials, or unnecessary customer personal data.

## Required operator setup (do not commit secrets)
- Managed PostgreSQL project and region.
- Object storage bucket and access policies.
- Meta developer app, business assets, permissions, webhook configuration.
- WhatsApp Business Platform number and approved templates as required.
- Google Sheets/Drive service account or existing Apps Script credentials.
- OpenAI API key and approved model configuration.
- n8n endpoint and authentication.
- Voice provider selected only after verifying Pakistan number support.
