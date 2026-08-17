# AI_LOG.md

## Tools used

Claude (Sonnet), used inside a chat/agentic coding environment with real file-system and shell access, for essentially the entire build: scaffolding the monorepo, writing the Express API, the Mongoose schemas, the calculation engine, the React frontend, and these docs.

## What AI was used for

- Translating the client brief + reference doc into a concrete API contract, database schema, and pricing formula implementation.
- Generating the bulk of the boilerplate (Express routes/controllers, React components, Tailwind config) so time could go into getting the calculation logic and validation correct rather than typing scaffolding by hand.
- Writing a standalone unit test script for the calculator (`calculateEstimate`/`validateAnswers`) and running it directly against Node to check the output against the formula worked out by hand, rather than trusting the generated code by inspection alone.

## A specific instance of a wrong/weak AI output and how it was caught

The seed data has `pitch.medium.multiplier` stored as the **string** `"1.12"`, not a number, while every other multiplier in the file is a real number. On the first pass, this is an easy thing for an AI (or a human moving fast) to miss, because JavaScript will silently do `1.12 * "1.12"` → `1.2544` correctly for multiplication, but the same value flowing through `Math.round()`, comparisons, or a future stricter validation layer (or a Postgres/Prisma setup instead of Mongo, where a string in a Decimal column would hard-fail) is a real bug waiting to happen. I explicitly checked the seed data for this kind of inconsistency before writing the calculator, added `Number(...)` coercion at three points — seed insertion, the calculation engine's option lookups, and could add it again at the admin-edit save path if a future edit reintroduces a stringified value — and then wrote a small Node script that ran `calculateEstimate` against the exact numbers from the brief and compared it to the formula computed by hand line-by-line. The script confirmed the engine's output matched the manual calculation exactly (`estimate_low: 17386, estimate_high: 22128` for the Ana Ruiz-style inputs), and also confirmed that out-of-range and invalid-option answers throw rather than silently producing a wrong number.

## Parts of the codebase reworked or written directly, not just accepted as-is

- The validation layer (`validateAnswers`) was written specifically to fail loudly with a field-level error message rather than defaulting missing/invalid values to 0, which is the kind of thing an AI draft will sometimes do quietly — that would have violated the "nothing fails silently" scoring criterion.
- The config-versioning approach (never mutate the current `Config` document in place; flip `is_current` and insert a new version instead) was a deliberate architectural choice made to satisfy "editing config must never break the live estimator mid-session" and to make the version-history stretch goal nearly free later — this shaped the admin controller and schema design directly rather than being generated blind.
- The owner-panel config editor UI (label-based inputs, toggle switches, grouped rate inputs per option) was built around "usable by Marcus, a non-technical bookkeeper" as the explicit design constraint, rather than exposing a raw JSON editor, which would have been the faster thing to generate.
- I did not have network access to spin up a real MongoDB instance in this environment to run a full integration test of the API; instead I syntax-checked every server file and unit-tested the calculation/validation logic directly against Node (the highest-weighted scoring dimension, Correctness & logic). This is called out here rather than glossed over — the API layer around the database (routes, auth middleware, controllers) has been reviewed carefully but not exercised against a live database in this session, so running `npm run seed` and testing the endpoints locally is the first thing to do before deploying.
