# DECISIONS.md

## Stack

MERN: React (Vite) + Tailwind on the frontend, Express on the backend, MongoDB + Mongoose for persistence. Mongoose was chosen over Postgres/Prisma because the config schema is inherently nested and semi-flexible (questions → options, each option carrying a different subset of pricing fields depending on question type), which maps naturally onto a document rather than a normalized relational schema. The tradeoff is weaker referential integrity, which matters less here since there's exactly one `Config` document active at a time and `Lead.answers` is intentionally freeform.

## Pricing formula, in plain language

For a given roof: take the square footage and multiply it by the selected material's per-square-foot rate, then add 10% on top for waste. Add the cost of tearing off the old roof (square footage × the selected layer count's tear-off rate — zero for new builds). Multiply that whole subtotal by the pitch multiplier (steeper roofs cost more to work on) and the stories multiplier (taller houses need more staging/labor). Add a flat $350 permit fee. That gives the mid-point estimate. The low and high numbers shown to the homeowner are that mid-point minus/plus a 12% spread, so they see a range rather than a false-precision single number. Every rate, multiplier, and fee comes from the database (`Config.modifiers` and each question's options) — nothing is hardcoded in the calculation engine itself, so Dale changing a rate in the owner panel changes the math immediately with no redeploy.

## What was deliberately left out of scope, and why

- **Multi-user roles / granular RBAC.** The brief describes one owner account (Dale) with Marcus using the same login. A single shared credential via JWT is the right amount of security for this scope; building out a users table, roles, and permissions would be solving a problem Dale doesn't have yet.
- **Multi-tenancy.** This is a single-business tool for Northline. Supporting multiple roofing companies on one deployment would mean adding a tenant/business concept throughout the schema and auth layer — real work with zero payoff for this brief.
- **Config version history UI, CSV export, webhooks, adding brand-new questions from the panel.** All listed as optional stretch goals; the schema already supports version history for free (each `PUT` creates a new `Config` document rather than mutating in place), but I did not build a UI to browse old versions in the 24-hour window. Prioritized a fully correct, fully working core flow over partially-built extras.

## Seed data oddities and how they were handled

- `pitch.medium.multiplier` arrived as the **string** `"1.12"` instead of a number. Normalized to `Number(...)` at seed time and defensively coerced again in the calculation engine (`Number(materialOpt?.rate_per_sqft ?? 0)`, etc.) so a future config edit that re-introduces a stringified number doesn't silently break the math.
- `ld_0917` (Bill Tanner) is on `config_version: 1` and references `slate_natural` (not in the current question set) plus keys that don't exist today (`chimney_count`, `gutter_replace`). Rather than trying to force it into the current schema, `Lead.answers` is stored as free-form JSON precisely so historical leads survive config drift without corruption or crashes in the leads table.
- The historical `estimate_low`/`estimate_high` values on the seed leads don't line up with my formula, and the brief explicitly says not to assume they should. Left as-is; they're historical record, not something my formula needs to reproduce.

## Questions I'd ask Dale before a real production launch

1. Should there be more than one admin login (e.g. separate accounts for Dale and Marcus), or is a shared credential genuinely fine long-term?
2. What's the actual SLA on following up with a lead — does he want an email/SMS notification the moment a new lead comes in, rather than having to check the panel?
3. Does he ever want to run more than one estimator (e.g. a separate one for gutters, as he mentioned) on the same site, or should "add a new question" stay inside the single roof estimator?
4. What happens if he wants to change the currency or serve a second region — is Columbus, OH the only market this needs to support?

## What I'd do next with another week

Add the version-history view and CSV export (schema already supports both), write integration tests around `/api/estimate` with a real test database, add rate limiting on the public endpoints to prevent scripted abuse of the lead form, and replace the shared single-admin login with per-user accounts and audit logging on config changes.
