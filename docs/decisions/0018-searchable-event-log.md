---
number: 0018
title: A search-only event log beside the thin dedup table
date: 2026-11-14
status: accepted
---

# 0018 — Searchable event log (`LogEvent`)

- **Status:** accepted
- **Date:** 2026-11-14
- **Deciders:** human (approved the Phase B design, 2026-11-14), Builder (shape recorded)
- **Partly supersedes:** ADR 0005 §1 ("Rejected: a full ledger storing each event's payload")

## Context

ADR 0005 §1 kept `IngestedEvent` to `eventId`, `runId`, `receivedAt` because nothing read a
payload back, and named the cost: raw events need "a Phase 5 migration" to become readable.
Phase 5 is closed and that migration was never written. The Log Explorer (`/logs`) is the
first reader: text search, time range, facets and a histogram across every event type.

## Decision

1. **New table `LogEvent`; `IngestedEvent` is unchanged.** Dedup stays thin and authoritative.
   `LogEvent` is for search only, never a source of truth; nothing derives entity state from it.
2. **Columns:** `id` (own key), `source` (`api` now; `harness` reserved for the JSONL import),
   `runId?`, `eventId?`, `stepId?`, `type`, `level`, `occurredAt` (client clock), `receivedAt`
   (server clock), `message`, `payload` (jsonb). Unique `(source, runId, eventId)`.
   Indexes: `occurredAt`; `(level, occurredAt)`; `runId`; trigram GIN on `message` (`pg_trgm`).
3. **Payload stored as accepted.** It already passed `parseTelemetryEvent` and
   `wire-sanitize.ts`, and was redacted/capped client-side (§15). The server adds no
   redaction; exposure equals what `ToolCall.input/output` and `Error.message` already store.
4. **Level and message are derived server-side at write time.**
   - `error`: `error.recorded`; `tool_call.recorded` with `success=false`;
     `run.completed`/`step.completed` with status `FAILED`.
   - `info`: everything else. `warn` is reserved, not produced yet.
   - `message`: one line per type, e.g. `tool search failed: upstream 503`.
5. **Agent facet joins `Step` at query time.** Not denormalized: `step.started` may arrive
   after the events that reference the step.
6. **Write points.**
   - Run/Step merge path: same transaction as `recordIngestedEvents`, same id list — an
     accepted event is logged, a `DUPLICATE` is not.
   - Entity path (decision/model_call/tool_call/error): right after the entity upsert,
     `skipDuplicates`. A failed log write is classified like any persistence failure
     (ADR 0010): the batch fails, the client retries, the upsert is idempotent.
7. **No backfill.** Events ingested before the migration do not appear in `/logs`.
8. **Retention:** none automatic yet. Rows grow with ingest; a `db:prune --older-than`
   command is backlogged.

## Consequences

- Read types for `GET /v1/events` live in `platform/shared/read/`; the ingest wire contract
  (`platform/shared/schema/**`) does not change.
- Ingest does one more insert per accepted event.
- The harness JSONL import (`source = harness`, no `runId`) needs no migration later.

## Addendum 2026-11-17

`IngestedEvent` now also has a nullable `payload jsonb` (run/step events only; null for older
rows). Added on explicit instruction, so decision 1 ("`IngestedEvent` is unchanged") no longer
holds. `LogEvent` is still the planned search table; this column is a cheap interim and may be
dropped once `LogEvent` ships. Needs El's confirmation.
