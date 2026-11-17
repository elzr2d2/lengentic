# Next session: lengentic usability + Log Explorer

Paste everything below the line into a new Claude Code session opened in `C:\CODE\lengentic`.

---

You are working in `C:\CODE\lengentic` only. Do not edit `C:\CODE\arms-os`. Another session owns it. Its only link to lengentic is reading `GET /health`, `GET /v1/runs` and `GET /v1/recommendations` at build time. Do not break those routes or their response shapes.

## Context (already decided, don't re-litigate)

- lengentic is the product. It keeps its OWN dashboard (`platform/dashboard`, Next.js, port 3000). We are not merging it into arms-os, and we are not building a separate "len-os".
- Goals: (1) make the SDK easy to adopt and integrate; (2) add a Log Explorer like Datadog's, but simpler; (3) a calmer theme that goes straight to the data.
- A review on 2026-11-14 (Claude + Codex) found these facts:
  - `platform/telemetry-sdk/README.md:17` uses `endpoint: 'http://localhost:3000'`, but the API runs on **3001** (`.env.example` `API_PORT=3001`). First-run users fail.
  - The root `README.md` opens with theory (G2, prior art). The quick start is buried.
  - `@lengentic/telemetry-sdk` and `@lengentic/shared` are `private` with `workspace:*` deps, so they cannot be installed outside the monorepo.
  - There are no convenience wrappers. Users call `startRun` / `startStep` / `complete` by hand.
  - Two log sources exist: `scripts/lib/log.ts` (console + JSONL at `.artifacts/telemetry/events.jsonl`, schema `.claude/rules/log-event.schema.json`) and the API's run telemetry.
  - **Blocker for the explorer:** `IngestedEvent` (`platform/database/prisma/schema.prisma:189`) stores only the dedup ids and receipt time, NOT the event payload. Nothing is searchable yet.
  - `RunsListQuerySchema` (`platform/shared/read/run-view.ts`) supports only limit/offset.
  - The dashboard theme (`platform/dashboard/src/app/globals.css`) has calm colors, but `main { max-width: 44rem }` and large padding. The run page (`app/runs/[id]/page.tsx`) is 8 stacked cards.
  - The code comments are very long (for example `playground/cli/happy-path.ts`). New code should use short comments, and the long reasoning goes in ADRs.

## Status 2026-11-17 (read first)

- Phase A is done and committed on branch `chore/wip-2026-11-14` (8343d23): README port fix, quick start first,
  SDK wrappers + tests, ADR 0017 (option A: bundle `shared`). `pnpm gates` green.
- `feat/ingested-event-payload` (96b83c2): `IngestedEvent.payload jsonb` + migration + ingest + integration test.
  Based on the WIP branch. Conflicts with ADR 0018 decision 1; see addendum.
- `docs/log-explorer-plan` (this branch): `docs/specs/log-explorer-plan.md`, autopilot close-out note.
- Nothing is pushed or merged. Resume: ask El to review/merge in order wip -> payload -> docs, then decide A or B in
  the plan, then start Phase B step 1. Do not build Phase B before that OK.
- Not re-observed: `docker compose up` image build from scratch (stack was already running; arms-os reads it).

## Phase A: quick wins (do first)

1. Fix the port in the SDK README. Check every other `3000`/`3001` mention in the docs. Done when: `grep -rn "localhost:300" --include=*.md` shows only correct ports.
2. Put a 10-line Quick start at the top of `README.md`: `docker compose up`, `pnpm dev`, emit one run with the SDK, then open `http://localhost:3000/runs`. Move the theory below it. Done when: you follow the steps on a clean checkout and see the run in the dashboard.
3. SDK wrappers, test-first: `run.withStep(opts, fn)`, `telemetry.withRun(opts, fn)` and `step.wrapTool(name, fn)`. They complete on return, record the error and fail on a throw, and re-throw or return the host's value unchanged. They must never throw their own errors (the "Silent means silent" rule in the SDK README). Done when: the new specs pass, `pnpm gates` is green, and the README shows them.
4. A packaging plan, without publishing yet: write an ADR on how the SDK becomes installable outside the monorepo (bundle `shared` into the SDK build, or publish both). Done when: the ADR is in `docs/decisions/` and El has picked an option.

## Phase B: Log Explorer (after A; get El's OK on the plan first)

5. Persist sanitized event payloads during ingest. Use a new table, or new columns with `occurredAt`, `level`/severity, `type`, `runId`, `stepId`, `agentName` and `message`, plus indexes and a retention note. Write an ADR first. Done when: an ingest spec shows that the payload round-trips.
6. Query API `GET /v1/events`: text search, time range, facet filters, cursor pagination, facet counts and histogram buckets. Done when: the controller and service specs pass.
7. Optionally import the `scripts/lib/log.ts` JSONL as a second source, so autopilot logs show in the same explorer. Done when: one command loads the JSONL and the explorer shows it.
8. The `/logs` page in the dashboard:
   - At the top, a search bar and a time picker.
   - On the left, facets: level, agent, run, step, type.
   - A small histogram with errors in red.
   - Dense rows (time · level · source · message), one line each.
   - Click a row to open a side drawer with the fields, the sanitized JSON and links to the run and step. Use the keyboard to move through rows.
   - All state lives in the URL.
     Done when: the specs pass and a manual check against the playground happy-path data works.
9. Theme: full-width layout for the data pages, smaller padding, monospace for times and ids. Use color only for level and status (error red, warn amber, info gray). Make the run page link into `/logs?run=<id>` instead of stacking 8 cards. Done when: both light and dark mode are readable, and `pnpm gates` is green.

## Rules

- Follow `CLAUDE.md` and the repo's ADR habit. Ask El before any new decision that changes the wire contract (`platform/shared/schema/**`).
- One step at a time. Each step has a check, and you run the check before you start the next step. Put ideas you don't build in `BACKLOG.md`.
- Commit only when El asks.
- When you are done, report in plain short sentences: what changed, whether the checks passed, and what El does next.
