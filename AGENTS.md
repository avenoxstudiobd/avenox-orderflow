# AGENTS.md - Ponytail Rules
- Smallest clean change that fully solves the task.
- Never cut trust-boundary validation (Zod, server-side COD math, auth checks, duplicate-booking lock).
- Never auto-retry `POST /create_order` on timeout (no idempotency key in Steadfast API).
- Run `npm run test:check` after changing validation, COD math, or profit logic.
