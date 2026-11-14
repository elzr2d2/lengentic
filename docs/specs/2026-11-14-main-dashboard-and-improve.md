# Main dashboard + Improve (Plan & run)

Status: APPROVED (El, 2026-11-14). Phase 1 + 2 shipped on `feat/main-dashboard`. Date: 2026-11-14.
UX input: [`docs/research/2026-11-14-dashboard-ux-codex.md`](../research/2026-11-14-dashboard-ux-codex.md) (Codex review).
Model: arms-os `tools/dashboard/template.html` + `skills/improve-harness`.

## Goal

Replace the status-only home page with a main dashboard in the arms-os style, and add an
**Improve your agents** loop: the dashboard lists fixes backed by Lengentic evidence (failed runs +
recommendations), and **Plan & run** launches Claude Code to plan, fix, review and merge them.
The improve agents report their own runs to Lengentic through the telemetry SDK.

Decision (El, 2026-11-14): Improve fixes **the user's agent code** (option A), not the Claude Code harness.

## Non-goals

- No personal arms-os data (spend, routines, vault notes).
- No auto-push. Merge to the local current branch only, as in arms-os.
- No invented severity scores or promised savings (Codex #2).

## Phases

Each step ≈15 min, has a check, and is verified before the next.

### Phase 1 — Main dashboard (read-only)

1. Shell: 12-column grid (~1200px), persistent nav `Dashboard · Runs · Recommendations · Event log`,
   health moved to a compact header indicator. Theme tokens light/dark + saved override. Check: page renders, typecheck + tests pass.
2. KPI row: Runs today, Failed today, Stale now, Open recommendations. Each links to its filtered list;
   timezone + stale threshold shown. Check: unit test of the KPI aggregation from `/v1/runs` + `/v1/recommendations`.
3. Recent failed runs card (5 rows, workflow/version, error, time, View run). Check: test + render.
4. Runs-per-day stacked bars by status, 7/30/90d, today marked partial, table fallback. Check: test of the bucketing.
5. Per-card states: loading skeleton, empty ("connect telemetry"), error ("Unavailable", never 0). Check: tests per state.

### Phase 2 — Improve card (still read-only)

6. ~~API `GET /v1/improve/opportunities`~~ Shipped as a pure dashboard function (`src/lib/opportunities.ts`) + Next route `GET /api/improve/opportunities` — no new API wire contract needed, it only joins two existing reads: groups failed runs + open recommendations by workflow into rows
   (proposed change, workflow, failed-run count, linked recommendation, evidence + counterexample links). Check: API test.
7. Improve card shows top 3 + "more". Check: render test.

### Phase 3 — Plan & run

8. Skills suite as a Claude Code plugin in `plugin/` (`lengentic-improve`, plus helpers). `lengentic-improve` follows
   arms-os `improve-harness`: plan → resource check → worktree subagents per model → opus review → local merge → report.
   Input = opportunities JSON. Check: plugin validates; dry-run produces a plan file.
9. Launcher: `lengentic://improve` (HKCU registration script + `--dry`) opens a terminal running `claude "/lengentic-improve"`.
   If not registered: copyable command + setup steps. Check: `--dry` prints the command.
10. Plan & run drawer: selected issues, repo/branch, merge policy, one confirm. Blocks duplicate launches. Check: UI test.

### Phase 4 — Logging loop + plan status

11. The skill emits each plan + task as a Run/Steps through `@lengentic/telemetry-sdk`. Check: a dry run appears in `/runs`.
12. Improve plan card: Planned / Running / Merged / Blocked counts, task list, blocked reason, links to diffs/checks.
    "Merged" is not "verified". Check: render test against seeded runs.

## Open questions

- Event log page: does ADR 0018 (searchable event log) ship before Phase 1 step 1, or does the nav link stay hidden until then?
- Plugin location: in this repo (`plugin/`) or a separate repo next to the SDK (ADR 0017)?
