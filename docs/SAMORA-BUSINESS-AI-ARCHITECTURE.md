# SAMORA Business AI Manager — Architecture & Delivery Plan

## Product objective
Build a business operations workspace for SAMORA combining content production, publishing, customer conversations, product data, scheduled workflows, and voice support. The customer-facing storefront remains protected while this feature branch develops the management system.

## Verified repository baseline
- Next.js 14.2.24, React 18, TypeScript, Tailwind CSS, Prisma 5.
- Prisma currently targets SQLite at `file:./dev.db`.
- Existing models: Product, Order, WhatsAppLog, CallLog, ContactMessage, SiteSetting, AdminUser, SyncLog, Category, Banner.
- Existing foundations: Google sync endpoints, WhatsApp Cloud API sender/webhook with simulator mode, voice-agent webhook/logging, Sharp-based image studio with local filesystem writes.
- Existing admin authentication uses a signed cookie session.

## Architecture decisions
1. Work only on `feat/samora-business-ai-manager`; do not deploy to production or alter `main` during foundation work.
2. Preserve the storefront and product/order schema until a migration plan and backup are verified.
3. Move production persistence to managed PostgreSQL and media to object storage in a dedicated migration. Keep SQLite as the current local baseline until compatibility, migrations, and data export/import are tested.
4. Keep Meta, WhatsApp, Google, AI, voice, and n8n credentials server-only. Never expose provider tokens through `NEXT_PUBLIC_*`.
5. Verify inbound webhook signatures/tokens, persist events idempotently, and queue long-running work.
6. Use durable scheduled jobs with idempotency keys, retry limits, dead-letter visibility, and timezone-aware schedules. Do not rely on in-memory timers or locks in serverless functions.
7. Apply hybrid autonomy: AI may draft, classify, summarize, and answer low-risk FAQs grounded in approved product/order data. Require owner approval for refunds, cancellations, discounts, financial commitments, account changes, and sensitive customer situations.
8. Start publishing in draft/approval mode. Enable auto-publishing only for explicitly configured campaigns after credentials and platform permissions are validated.
9. Record every external action with actor, channel, outcome, provider ID, timestamps, and correlation ID.

## Proposed modules
- Overview: operational status, pending approvals, publishing queue, inbox alerts.
- Content Studio: upload, media edit/generation, platform-specific copy, hashtags, drafts.
- Publishing Calendar: scheduling, approval state, retry/error history.
- Connected Accounts: Meta OAuth, WhatsApp Cloud API, Google Sheets, AI provider, voice provider.
- Unified Inbox: Instagram, Facebook Messenger/comments, WhatsApp; assignment and escalation.
- Product Intelligence: sheet sync, SKU lookup, stock/price grounding, product post queue.
- AI Policy & Knowledge: business persona, brand voice, approved FAQs, response boundaries.
- Voice Desk: inbound call events, transcript, summary, callback requests.
- Automation: n8n workflow status and execution history.
- Audit & Analytics: action trail, delivery status, engagement and support metrics.

## Integration constraints to validate
- Meta app review, business verification, account type, publishing/messaging permissions, webhook subscriptions, token lifecycle.
- WhatsApp number registration/coexistence or migration path; template and customer-service window rules.
- Instagram/Facebook publishing formats, media requirements, and API limitations.
- Google Sheet ownership, column mapping, service-account access, source-of-truth rules.
- Voice provider support for Pakistani numbers, inbound routing, local number availability, latency, consent, and recording requirements.
- OpenAI model/tool availability, costs, content policy, and media size/duration limits.

## Delivery phases
### P0 — Safe foundation
- Remove hardcoded session signing-secret fallback.
- Remove default WhatsApp webhook verification and owner-phone values.
- Document environment variables and local/release workflow.
- Audit remaining secrets, default credentials, local filesystem writes, webhook verification, and authorization.

### P1 — Production infrastructure
- Select managed PostgreSQL project and region.
- Design Prisma migration and backup/restore procedure.
- Migrate media to private object storage with signed URLs.
- Add durable queue/scheduler and idempotency records.
- Add environment validation and health checks.

### P2 — Manager workspace
- Build isolated business-manager UI.
- Add integration connection status and configuration validation.
- Add approval queue and audit trail.

### P3 — Content and publishing
- Content pipeline, media asset records, drafts, scheduling, Meta publishing adapter.
- Validate preview and live publishing against test assets before production accounts.

### P4 — Product automation
- Normalize sheet columns and SKU mapping.
- Sync products safely and schedule daily post candidates.
- Prevent duplicate products and stale inventory claims.

### P5 — Unified customer service
- Normalize inbound events, persist conversations, ground AI replies, add escalation and operator handoff.
- Enable low-risk auto-replies only after a test suite passes.

### P6 — Voice and optimization
- Select a supported voice provider and build inbound call handling.
- Add metrics, alerting, retention controls, and operational playbooks.

## Definition of done
- Typecheck, lint, tests, and production build pass.
- No secrets in source, logs, browser bundles, or committed environment files.
- Authorization and webhook verification tested.
- Failure, retry, duplicate-event, and rate-limit paths tested.
- Preview deployment verified before any production release.
- No production deployment or live customer messaging without explicit approval.
