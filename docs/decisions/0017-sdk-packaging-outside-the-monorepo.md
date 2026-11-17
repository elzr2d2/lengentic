---
number: 0017
title: How the telemetry SDK becomes installable outside the monorepo
date: 2026-11-14
status: accepted
---

# 0017 — SDK packaging outside the monorepo

- **Status:** accepted (nothing is published by this ADR)
- **Date:** 2026-11-14
- **Deciders:** human (picked A, 2026-11-14), Builder (options recorded)

## Context

`@lengentic/telemetry-sdk` and `@lengentic/shared` are both `"private": true`, and the SDK
depends on `"@lengentic/shared": "workspace:*"`. Outside this repo neither can be installed.

The SDK uses `shared` at runtime, not only for types: `events.ts` validates every envelope
with `TelemetryEventEnvelopeSchema` and `TELEMETRY_PAYLOAD_SCHEMAS` before enqueue, and
reads `INGEST_LIMITS`, `MAX_NAME_LENGTH`, `TELEMETRY_SCHEMA_VERSION`. `shared` depends only on
`zod`. It also exports `./read` (API read models), which the SDK never imports.

The build today is plain `tsc` (no bundler installed).

## Options

### A. Bundle `shared` into the SDK build (recommended)

Build the SDK with a bundler (tsup/tsdown) that inlines `@lengentic/shared` into `dist/` and
its `.d.ts`; keep `zod` an ordinary `dependency`. Publish one package.

- One public package, one version; the wire contract stays an internal detail.
- `shared`'s `./read` and API-only exports never become public API.
- Cost: a bundler dev-dependency and a `.d.ts` bundling step; a spec that installs the packed
  tarball into a temp dir and imports it, so a missed inline fails the build.
- A host that also wants the schemas (to validate on its side) cannot get them; it would
  need option B later.

### B. Publish both packages

Drop `private` on both; `pnpm publish` rewrites `workspace:*` to the real version.

- No build change.
- Two packages to version in lockstep (needs changesets or equivalent); every export of
  `shared`, including `./read`, becomes public API we must keep stable or split out.
- An SDK/shared version skew on the host is possible and produces wire-contract mismatches.

### C. Tarball only (interim, no registry)

`pnpm pack` both and install from files or a git URL. Proves installability, but is not a
distribution story; useful only as the smoke test inside A or B.

## Decision

**A — bundle `shared` into the SDK build.** It publishes the smallest surface and cannot skew.

## Consequences

- `platform/telemetry-sdk` gains a bundler build; `check:boundaries` rule "SDK imports
  `shared` only" still holds at source level.
- New check: pack + install into a temp dir + `import { createTelemetryClient }` runs.
- Publishing itself (registry, name scope, provenance) is a separate decision.
