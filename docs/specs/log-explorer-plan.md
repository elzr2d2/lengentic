# Log Explorer plan (Phase B, not started)

Status: plan only. Needs El's OK before any Phase B code. Decisions: ADR 0018.

## Open decision first

ADR 0018 says a new `LogEvent` table and `IngestedEvent` unchanged. On 2026-11-17 `IngestedEvent.payload`
(jsonb, run/step events only) was added on instruction. Pick one:

- A. Keep `LogEvent` as the search table; drop `IngestedEvent.payload` later.
- B. Search `IngestedEvent` only. Cheaper, but no entity events (tool_call, error, decision, model_call), no level/message columns.

Recommendation: A. Entity events never reach `IngestedEvent`, and the explorer needs level and message columns.

## Steps (each has a check; run it before the next)

1. `LogEvent` table + migration (`pg_trgm` GIN on `message`). Check: migration applies on empty and populated DB.
2. Write `LogEvent` rows on ingest, same transaction as the ledger write. Check: integration test, payload round-trips; duplicates not logged.
3. Read types in `platform/shared/read/` (no change to `schema/**`). Check: shared spec.
4. `GET /v1/events`: text search, time range, facets, cursor, facet counts, histogram. Check: controller + service specs.
5. Optional: import `.artifacts/telemetry/events.jsonl` (`source = harness`). Check: one command, rows visible.
6. `/logs` page: search + time picker, facets, histogram, dense rows, drawer, keyboard nav, state in URL. Check: specs + manual check on playground data.
7. Theme: full-width data pages, mono ids/times, color only for level/status; run page links to `/logs?run=<id>`. Check: light and dark readable, `pnpm gates` green.

## Constraints

- Do not change `GET /health`, `/v1/runs`, `/v1/recommendations` shapes (arms-os reads them).
- Short code comments; reasoning goes in ADRs.
- Retention: none automatic; `db:prune` is in BACKLOG.

## Unresolved

- A or B above.
- Is `warn` ever produced, or only reserved?
- Histogram bucket sizes per time range.
