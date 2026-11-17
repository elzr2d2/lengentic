# BACKLOG

Ideas that are valuable but not required by the current phase's Definition of Done
(`MVP_PLAN_V3.md` §8). Nothing here may expand the active phase.

The standing post-MVP list lives in `MVP_PLAN_V3.md` §27 and is not duplicated here. This
file records items **discovered during implementation**, with the discovery context that
makes them actionable later.

Entries are **never deleted.** A resolved item gains an **Addressed `<date>`** paragraph and
stays where it is, because the reasoning that deferred it is worth as much as the fix. This
file is a ledger, not a queue — read the closing paragraph before assuming an entry is open.

An item deferred on "not enough data yet" must name **how much data**, or it is deferred
forever and nobody notices.

**Active and unresolved entries only, as of 2026-08-19.** The "stays where it is" rule
above is amended: an addressed or superseded entry moves — verbatim, **Source:** and
**Trigger:** lines intact — to `docs/archive/BACKLOG_HISTORY.md` at wave gates, so
retrieval ranks open work first. Nothing is deleted; the two files together are the full
ledger.

---

## Discovered during Phase 4 (2026-09-02)

### `tool_call.recorded`'s `error` ships uncapped and unredacted

**Source:** Reviewer re-review of `p4.sdk-entity-emitters` at `d59576d`,
`.artifacts/evidence/4/p4.sdk-entity-emitters/reviewer-rereview/review.md`.
**Trigger:** `p4.sdk-drop-reporting`.

`platform/telemetry-sdk/src/handles.ts:283` passes `tool_call.recorded`'s `error` free text
straight through, while its new sibling `error.recorded` routes the same class of text through
`PayloadSafety.text`. The JSDoc `p4.sdk-entity-emitters` wrote argues for capping and
redacting exactly this; the argument is unmet one function away.

Pre-existing — outside that node's blast radius, so it was not fixed there (`REFAC-3`). It is
one line to route, and the sibling is the precedent, so this stays cheap until someone adds a
third caller and copies the wrong one.

**Addressed 2026-09-03** (Phase 4 phase gate repair attempt 1, Reviewer finding S2 first half).
`platform/telemetry-sdk/src/handles.ts`'s `recordToolCall` now routes `call.error` through
`recorder.safety.text(call.error, 'error')`, the same mechanism `recordError` already used for
`message`. Regression: `platform/telemetry-sdk/test/entity-emitters.spec.ts` "offers
`tool_call.recorded`'s error to the caller redact hook at path 'error', the same as
`error.recorded`'s message" — a secret embedded mid-sentence in `error` no longer reaches the
wire, proven the same way the `error.recorded` precedent already was.

### The SDK screens neither `U+0000` nor lone surrogates

**Source:** same re-review, cross-checking the lane against `main` @ `69eefd1`.
**Trigger:** `p4.sdk-drop-reporting`.

`main`'s `containsUnsafeUnicode` now rejects `U+0000` and lone surrogates event-level at the
API (`platform/api/src/telemetry/wire-sanitize.ts`), because Postgres cannot store them. The
SDK screens neither before emitting.

Not currently exploitable from inside the SDK: `prefixOf` was verified surrogate-safe, so the
SDK cannot _create_ a lone surrogate by truncation. But `error.message` on `error.recorded` is
**the first caller-controlled free-text field on this wire**, so a caller can now hand the SDK
a string the API will reject. Today that is a rejected event and a drop; the reason it matters
is that the SDK's own contract is to never throw and to drop _knowingly_, and this drop is
invisible to it.

### `pnpm kb show §21` returns a degenerate one-line section

**Source:** Phase 5b recon, 2026-09-02, `.artifacts/framing/phase-5b-recon.md`.
**Trigger:** next `check:kb` change, or the first 5b packet that needs §21.

`pnpm kb show §21` returns only the heading, with range `MVP_PLAN_V3.md:1099-1099`. The real
body is `MVP_PLAN_V3.md:1099-1145` — the whole Recommendation entity contract. `pnpm oracle
packet` slices it correctly, so the contract itself is intact and no packet has been briefed
from a truncated §21.

The retriever's index for that anchor is simply wrong, and `pnpm check:kb` runs in CI
(`.github/workflows/ci.yml:91`) without catching it. Worth knowing _why_ before fixing: a
section-boundary bug that produces a one-line section silently is the retrieval equivalent of
a green that lies — it answers, and the answer is empty. Whatever the cause, the scenario that
catches it belongs in `check:kb`.

---

## Discovered during Phase 0 plan review (2026-08-14)

### Context-conditional defaults

**Source:** corrections doc §1.
The corrected group key aggregates across `contextKey`, which licenses the claim _"this
option wins across varied situations."_ A per-`contextKey` analyzer would license a
finer claim — _"in `post_refactor_large_diff`, always NO"_ — which is more actionable but
needs far more data per group and directly contradicts G2's purpose. A real v2 analyzer,
not an MVP variant of the existing one.

### Recommendation demotion on regression

**Source:** [Progressive Crystallization](https://arxiv.org/abs/2607.07052) — Arun Malik,
"Turning Agent Exploration into Deterministic, Lower-Cost Workflows in Production",
submitted 2026-07-08. Citation verified 2026-08-16. Also §0 of the corrections doc.

That system pairs promotion with a circuit-breaker that demotes a deterministic playbook
back to hybrid on execution failure or acceptance-test regression. LenGentic has an
`ACCEPTED` recommendation status and no mechanism to notice that an accepted default
stopped holding. Related to, and probably subsumed by, §94's **shadow mode**, which is the
honest version — it produces the counterfactual instead of inferring it.

Two things worth carrying forward from the paper itself, since §2's prior-art table quotes
only its promotion gate. Its reported production result — deterministic execution 0% → 45%
over eight months, per-incident agent cost down >70% at doubled incident volume, on a cloud
networking AIOps platform handling tens of thousands of incidents monthly — is the closest
external evidence that the thesis LenGentic shares with it holds at scale, and §2 currently
cites the paper only to differentiate from it. Second: its domain, AIOps incident
resolution, has automatic objective attestation, which is a direct counterexample to the
"only coding/QA has cheap ground truth" claim recorded below under _the plan already picked a
beachhead_.

### Weight counterexamples by attestation

**Source:** observed in fixture `D2`.
`D2` reports three counterexamples: one attested `SUCCESS` and two `UNKNOWN`. A dissent
whose outcome was never attested is weaker evidence than one known to have succeeded, and
the current output gives them equal visual weight. Options: sort attested-first, annotate
the count as "3 (1 attested)", or exclude `UNKNOWN` dissents from the concentration
calculation. Deliberately **not** decided in Phase 0 — it changes what the report claims,
and the fixtures should drive that decision rather than an aesthetic preference.

**Premise void 2026-08-17.** This entry assumed the Phase 0 reading, where a counterexample was
any minority-selected row and could therefore be `UNKNOWN`. §20.1's reading — landed in the
grid on 2026-08-17, see `.artifacts/evidence/5a/fixture-semantics-review.md` — counts only
attested rows, so an unattested dissent is not a counterexample at all and there is nothing to
weight. `D2` now carries four, all attested. What survives is the _concentration_ question:
`minorityContextConcentration` is still a group-by over minority rows, `UNKNOWN` ones included.

### Concentration output is noisy for wide minorities

**Source:** observed in fixture `D9`.
A 60/40 split across 11 contexts prints an 11-row concentration table for a group that
produced no recommendation. The rows are correct but carry no signal — a scattered
minority is a single finding ("the boundary is not context-shaped"), not eleven. Consider
collapsing to a scatter/concentration summary when no single context exceeds some share.

## Discovered during Phase 1 (2026-08-14)

### Slim the API runtime image

**Source:** `docker/api.Dockerfile`.
The runtime stage copies the whole built workspace, dev dependencies included, because
`pnpm deploy` needs `inject-workspace-packages=true` and that setting replaces local
symlinks with copies, which degrades the day-to-day dev loop. The dashboard image is
already lean via Next's `output: 'standalone'`. Revisit if image size becomes a real
constraint; it is not one for a local-only MVP.

### Upgrade ESLint 10 and dependency-cruiser 18

**Source:** pnpm reported newer majors during install. Gate corrected 2026-08-16 after
checking upstream.

ESLint v10.0.0 shipped 2026-02 and is on 10.8.1; dependency-cruiser 18 is out. **Neither
depends on TypeScript 7** — the original entry bundled all three majors behind one blocker
that applies to only one of them, which is why nothing moved. These two are an ordinary
dependency bump and can go whenever a phase has room. Check `eslint-config-next` supports
ESLint 10 first (vercel/next.js#91702); that is the only known coupling.

### Upgrade to TypeScript 7 — blocked upstream, not by us

**Source:** same install, corrected 2026-08-16.

TypeScript 7.0 (the Go port) reached GA in 2026-08. The blocker is not "typescript-eslint
has not got round to it": typescript-eslint **closed the TS 7 support request as `not
planned` on 7.0 launch day**, because TS 7.0 ships without a stable programmatic API. That
API is targeted at **TS 7.1**, several months out as of mid-2026. Microsoft's
`@typescript/typescript6` package provides a `tsc6` executable and re-exports the 6.0 API so
tooling that imports `typescript` directly keeps working in the meantime.

So the trigger is precise and external: **typescript-eslint publishes a release naming TS 7.1
as supported.** Nothing this repository does moves it earlier. Deferred deliberately — a
portfolio project that cannot build is worse than one on a six-month-old compiler.

### Rename `zodBody` — it is used at `@Query` sites too

**Source:** Reviewer finding, §35 harness validation run (2026-08-15).

`platform/api/src/common/zod-validation.pipe.ts:36` exports `zodBody`, and its docstring
says controllers should read as `@Body(zodBody(EventBatchSchema))`. The disposable §35
endpoint used it at a `@Query` site, where it works correctly but the name is a lie.

This is permanent Phase 1 code and Phase 2's ingestion controllers will copy whatever
precedent it sets. Options: rename to `zodPipe`, or keep `zodBody` and add a `zodQuery`
alias so the call site reads honestly. Not urgent — nothing is wrong at runtime — but it
gets more expensive to change once §41's ingestion endpoints exist.

## Discovered during agent-harness refinement (2026-08-16)

### Nine-agent roster — deliberate deviation from §18 / v3 §9

**Source:** human decision, 2026-08-16.

`MVP_PLAN.md` §18 and `MVP_PLAN_V3.md` §9 specify a roster of four (Architect, Builder,
Validator, Reviewer), with Diagnostician and Reflector created **only when a real failure
demands them**, and §21 merges v1's Runner and Tester into Validator because the handoff cost
exceeded the separation benefit.

Five further agents — `runner`, `tester`, `watchdog`, `diagnostician`, `reflector` — were
present in `.claude/agents/` as imports from another project, and the decision was taken to
keep all nine rather than delete the unsanctioned five. They were rewritten to this
repository with non-overlapping scopes:

```text
runner        execute, report raw evidence, interpret nothing
validator     per-packet / per-wave behavioural validation   (the hot path)
tester        per-phase adversarial falsification, fresh session
watchdog      judgement layer over `pnpm check:integrity` + diff scope
diagnostician escalation from a BLOCKED handoff with unclear cause
reflector     cross-milestone process and cost retrospective
```

The cost this carries is standing context load and a real risk that two roles get invoked
"to be safe". `reflector` owns detecting that: if a milestone shows `runner`, `tester`, or
`watchdog` invocations whose output never changed a decision, the §21 merge was right and
they should collapse back into `validator`.

`handoff.schema.json`'s `owner` enum gained `diagnostician` and `human`. The reporting-only
roles are never an owner, so the enum did not grow to nine.

## Discovered while building the lane workflow (2026-08-16)

### Only Phase 2 has path ownership

**Source:** `scripts/oracle/graph.json`, `lanePolicy`.
Ten Phase 2 nodes carry `own.allowed`, `validate`, `risk` and `changeClass`. The other
thirty-five do not, so every one of them fails R3/R7/R10 in `pnpm lanes decide` and runs
sequentially. That is the correct default and not a bug — but it means Phases 3–7 cannot
fan out until someone annotates them, and annotating a phase is a decision about who owns
which directory, not a formality. Do it at the start of each phase, not in a batch now:
paths for code that does not exist yet are guesses, and a guessed boundary is worse than an
absent one because the gate then reports green.

**Partly superseded 2026-08-16.** The count is no longer accurate: `pnpm lanes decide
p2.shared-schema p5.engine-pkg` returns `R3 ok`, `R7 ok`, `R10 ok` and `R14 ok` with
`p5.engine-pkg` declaring its own surface and packet source, so at least one node outside
Phase 2 is annotated. The reasoning above still holds and the policy is unchanged — annotate
at the start of the phase, never in a batch. Only the "thirty-five do not" figure is wrong.
Re-derive from `scripts/oracle/graph.json` before planning a fan-out on it; this entry was
cited in a delivery plan and the stale number would have added an annotation packet that was
not needed.

### The lane matcher exists twice

**Source:** `.claude/hooks/lib/match-path.mjs` and `scripts/lanes.ts`.
The PreToolUse hook cannot import from `scripts/` — it has to work before `pnpm install`,
same constraint that made `validate-schema.mjs` reimplement a JSON Schema subset. So the
glob matcher is written twice, and `pnpm check:lanes` scenario 20 asserts the two agree on a
table of cases. Acceptable, and cheaper than the alternatives, but the parity table is the
only thing holding them together — extend it whenever either side learns a new pattern form.

### `pnpm lanes decide` has no cost model

**Source:** requirement R12.
"Estimated benefit exceeds overhead" is currently a count heuristic: at least `minUnits`
units, each self-contained. Real overhead is dispatch tokens plus review plus integration
plus the probability of a conflicted merge, and none of that is measured. The telemetry in
`.artifacts/telemetry/lanes.jsonl` is where the data to replace the heuristic will come
from — after enough batches for Reflector to have something to fit.

**Trigger (added 2026-08-16):** ≥20 dispatched batches in `lanes.jsonl` with both modes
represented, ≥5 of them parallel. Below that a fitted model is a story about four data
points. If the MVP ends without reaching it — likely, since it is one developer locally —
close this entry as _not reachable at this scale_ rather than carrying it indefinitely.

---

## Discovered while specifying Agentic System Awareness (2026-08-16)

`MVP_PLAN_V3.md` §29 defines the capability and stages it. Stage 1 is Phase 3 work. Stages 2
and 3 are recorded here and in §27, and are **not** MVP deliverables — the evidence they
would operate on does not exist yet.

### Awareness Snapshot — sequential vs parallel comparison

**Source:** §29 stage 2.
An on-demand snapshot comparing the two strategies on success rate, duration, token usage,
retries, rework, conflicts and validation failures, plus dominant-option failures and
minority-option successes. It is an ordinary §20 analyzer over
`decisionType = execution_strategy` and needs no new gate — G1–G5 already say `SUPPRESSED`
when the evidence is thin, which is the honest answer for the entire MVP window.

Not built now because a comparison over zero parallel runs is fabricated, not cautious. The
Phase 3 instrumentation is what lets this be added later without a migration.

**Trigger (added 2026-08-16):** the gates already state it — G1 (30 `execution_strategy`
samples) and G2 (5 distinct `contextKey`s) on a single `(workflowName, workflowVersion)`
pair. That is the honest threshold and it is the same one every other group answers to. Say
so here rather than "later", because "later" is how an item outlives the project.

### Orchestrator consumption of strategy recommendations

**Source:** §29 stage 3.
An external orchestrator asking LenGentic what to do, and acting on it. Requires explicit
opt-in, guardrails, rollback, policy enforcement and sequential fallback — all of which are
the orchestrator's obligations, not the Platform's. §4 forbids the reverse direction
permanently: LenGentic exposes evidence and never reaches into a running system.

### Evaluator threshold telemetry

**Source:** §29 condition 11, and the same gap already recorded above for lane requirement R12.
`availableConcurrency >= 2` and the configurable maximum are both asserted, not derived. The
product evaluator will accumulate the same kind of evidence `.artifacts/telemetry/lanes.jsonl`
accumulates for the harness. Worth revisiting once there is enough of it to fit — as one
change, since both are the same unmeasured overhead question wearing different clothes.

**Trigger (added 2026-08-16):** whichever of R12's ≥20 batches or the Awareness Snapshot's
G1/G2 arrives first. Do not fit either in isolation; the shared cause is that nobody has
measured what a parallel dispatch actually costs.

---

## Discovered while wiring structured logging (2026-08-16)

### The logger has no `WARN`-and-above escalation path

`scripts/lib/log.ts` throws on an unsound event, which is right for a script. An agent-side
caller may want the event downgraded and recorded rather than the run aborted. Worth deciding
once something outside `pnpm lanes` emits events; deciding it now would be designing against
a caller that does not exist.

---

## Discovered during a product-strategy session (2026-08-16)

### The first thing that gives a user value is the last thing built

**Source:** product-strategy session, 2026-08-16 — a strategy finding, not an implementation
finding. No command, fixture or file produced it; it is a cross-read of §20.2, Phase 4 and
Phase 5 work packages.

§20.2 Repeated Failed Action fires on three consecutive failed attempts with the same
`inputFingerprint` — inside a single run. No `contextKey`, no gates, no volume. It is the only
analyzer that produces output for a user on their first run. It is scheduled for Phase 5, work
package 4, with fixtures R1–R3 marked "Introduced: Phase 5". Run Explorer is Phase 4; the SDK
is Phases 2–3.

Consequence: under the current build order a new user gets nothing until the second-to-last
phase. This reads the two analyzers as two value tiers rather than as two peers — §20.2 works
at volume zero, §20.1 needs G1×G2 (30 samples × 5 contexts). The plan never frames them that
way.

Not a request to re-sequence the approved MVP. `CLAUDE.md` forbids redesigning it mid-flight.
Decide at the Phase 3→4 boundary, where the ordering consequence becomes real.

### The plan already picked a beachhead without declaring it

**Source:** product-strategy session, 2026-08-16 — a strategy finding, not an implementation
finding. No command or fixture produced it; it was observed by reading Phase 6 Scenario 3 and
§20.2's required example.

Phase 6 Scenario 3 uses decisionType `run_tests_after_code_change` with contextKeys
`post_edit_small_diff`, `post_refactor`, `post_dependency_bump`, `post_config_change`. §20.2's
required emission example is `run_tests("checkout.spec.ts") → FAILED ×3`. The reference
consumer is a coding/QA agent.

Argued rationale for making that explicit: G5 (outcome coverage >= 80%) is the scarcest input
in the product, and coding/QA is the candidate domain where attestation is **cheapest** — a
test exit code the caller already has. Customer-facing agents have volume but expensive
ground truth, and §26 excludes Authentication and Multi-Tenancy, which that market requires
on day one. Internal automation has bespoke workflows, so `contextKey` means something
different per customer.

**Corrected 2026-08-16.** This entry originally said coding/QA is the _only_ domain where
attestation is automatic and objective. That is false, and the counterexample is sitting in
this same file: the Progressive Crystallization paper's domain is AIOps incident resolution,
where the outcome is attested by whether the incident closed. Any domain with a downstream
deterministic checker qualifies. The argument survives on **cheapness**, not uniqueness —
overstating it invites a rebuttal that discredits the whole section.

Market context, also checked 2026-08-16: the trace-and-eval layer this sits next to is
crowded — LangSmith, Langfuse, Braintrust, Arize, Opik, AgentOps, Laminar. The gated,
counterexample-carrying recommendation is a different object from a trace with eval scores
attached, so this is not a me-too. But coding/QA plus CI-gated evaluation is precisely
Braintrust's occupied ground, and this entry reads as though the slot were empty. It is not.
What none of them do is the `workflowVersion` churn problem named below — which is a better
differentiator than the domain choice.

The identified risk is not volume. It is `workflowVersion` churn: §18 makes `workflowVersion`
part of the group key and fixture D8 shows a 50-sample group splitting into 26+24 and both
halves failing G1. Coding agents change prompts often, and each change resets the counter.

No product change requested. Record so the Playground's implicit domain choice is a stated
one, and so the churn risk is visible before Phase 6.

### `contextKey` is an onboarding wall with no on-ramp

**Source:** product-strategy session, 2026-08-16 — a strategy finding, not an implementation
finding. No command, fixture or file produced it; it comes from reading §14 and §19.

§14 requires the caller to compute `contextKey` and forbids the Platform from inferring it.
The epistemic rule is correct for aggregation claims. As an onboarding requirement it asks a
new user to formalize their domain's equivalence classes before they have seen any value, and
§14 also makes cardinality entirely their obligation with no feedback loop — a
high-cardinality key is indistinguishable from a diverse one until the data runs out.

Two candidate mitigations, neither designed:

- Caller-side derivation helpers shipped in the SDK (e.g. deriving a key from a declared set
  of coarse enumerated fields). The derivation still runs in the caller's process, so §14's
  boundary holds; the Platform still infers nothing.
- A progress display toward the gates ("17/30 samples · 3/5 contexts · needs 13 more samples,
  2 more contexts") instead of an empty result. Same thresholds, but it makes the wait legible
  and teaches what `contextKey` is without a document.

Explicitly not: lowering G2 for low-volume users. G2 is the differentiator per §2, and a lower
default manufactures exactly the false positives the plan names as the failure mode.

---

## Discovered during the first Docker execution (2026-08-16)

Three defects, all in files committed earlier and executed for the first time on this date.
All three are fixed; what follows is what was deliberately **not** chased.

### `@vercel/nft` resolves `@swc/helpers` differently under pnpm's isolated layout

**Source:** Diagnostician, `.artifacts/diag-dashboard-swc/`.

`@swc/helpers` lists `module-sync` first in its exports map. Node 24 honours that condition
from `require()` and lands on `esm/_interop_require_default.js`; Next 16.3.1's tracer takes
the `default` target and records `cjs/_interop_require_default.cjs`. Under a flat
`node_modules` the tracer records both and the standalone output boots; under pnpm's default
symlinked layout it records only the CJS variant and the container restart-loops on
`MODULE_NOT_FOUND`.

Verified empirically in both directions. The internal mechanism — why the layout changes
which condition the tracer picks — is **not** established, and establishing it belongs in a
Next.js issue with a minimal repro, not in this repository. `docker/dashboard.Dockerfile`
works around it with `--config.node-linker=hoisted` on both the install and the build.

Two untested alternatives, recorded so nobody re-derives them: declaring `@swc/helpers` as a
direct dashboard dependency (reasoning says no — the package is already present and correctly
symlinked, only its `esm/` subdirectory is missing, but that is inference), and
`outputFileTracingIncludes` in `next.config.ts` (the glob would have to encode the `.pnpm`
hash directory name, which changes on every peer-dependency bump).

**Surveyed 2026-08-16, after the fix was already in.** This failure is a well-known class,
and the survey should have happened before `node-linker=hoisted` was reached for:

- vercel/next.js [#48017](https://github.com/vercel/next.js/issues/48017) — missing
  dependencies in standalone output under pnpm.
- vercel/next.js [#95450](https://github.com/vercel/next.js/issues/95450) — standalone
  symlinks resolving outside `.next/standalone`. Reported as **Windows-only, not reproducing
  on Linux**, which matters: our build runs in a Linux container, so the mechanism recorded
  above may be misattributed even though the workaround empirically works.
- vercel/next.js [#40482](https://github.com/vercel/next.js/discussions/40482) — same shape
  in a pnpm monorepo.

The community fix is **`outputFileTracingRoot`** pointed at the workspace root, plus copying
store entries with `cp -rL` so scoped packages keep their internal symlinks. That is cheaper
than hoisting the whole build stage and is **not** among the two alternatives above. The
ingredients of our mechanism are real — Node's `module-sync` condition
([nodejs/node#54648](https://github.com/nodejs/node/pull/54648)) and `@swc/helpers` exposing
`module-sync` ([swc#9995](https://github.com/swc-project/swc/pull/9995)) both exist — but the
documented root cause in every report above is symlink handling during the standalone copy,
not the tracer choosing a different exports condition. Try `outputFileTracingRoot` before
filing anything upstream; a bug report resting on an unproven mechanism wastes a maintainer's
time and ours.

### Cost of hoisting the dashboard build stage is unquantified

**Source:** same investigation.

`--config.node-linker=hoisted` takes the filtered install from 9 top-level packages to 547 and
runs the `@swc/core`, `esbuild`, `prisma` and `@prisma/engines` postinstalls. Build stage only
— the runtime image is assembled from `.next/standalone` and is unaffected — but build time
and build-cache size both rise, and neither was measured. It is not a constraint for a
local-only MVP.

**Trigger, per this file's rule against unbounded deferral:** `p7.ci-full` is the first thing
that runs this build on a cold cache where the cost is visible. Measure the dashboard build
stage there and record the number in this entry. Revisit only if it exceeds **3 minutes cold**
or the build cache exceeds **2 GB** — otherwise close the entry with the measurement and the
finding that hoisting was free. Both figures are chosen as "obviously fine below this", not
derived; the point is that a number exists to test against, not that it is the right number.

### `pnpm test:integration` needs Docker on PATH, and nothing says so

**Source:** observed while running the Phase 1 validation block.

A shell without `C:\Program Files\Docker\Docker\resources\bin` on PATH fails with
`spawn docker-credential-desktop ENOENT` from inside Testcontainers' credential provider —
which reads as a Testcontainers bug rather than a missing PATH entry. Cost a diagnostic cycle
here. Worth a line in the README's prerequisites when `p7.readme` is written, since Phase 7's
clean-clone smoke test will hit exactly this on a fresh machine.

---

## Discovered while pressure-testing the premise (2026-08-16)

Six findings about the thesis itself rather than about any implementation of it. None was
produced by a command or a fixture; all came from reading §1, §2, §14, §18, §19 and §20
against each other and against the outside world.

Every one of these touches `MVP_PLAN_V3.md`. **None may be taken mid-phase** — `CLAUDE.md`
forbids redesigning the approved MVP while implementing it, and two of them change what a
gate means. Recorded here so the decision is available at the boundary where it becomes
cheap, and so nobody re-derives the argument from scratch.

### `workflowVersion` belongs in the dimension, not the group key

**Source:** premise review, 2026-08-16. §18 group key vs fixture D8.

§18 makes `workflowVersion` part of the group key, so a prompt edit **splits** the group.
Fixture D8 already demonstrates the cost: a 50-sample group splits into 26+24 and both halves
fail G1. The window in which a group can reach 30 samples is therefore the window in which
nobody edits the workflow — and agentic systems are the least version-stable software there
is. The realistic steady state for a real caller is `SUPPRESSED` forever, which is
indistinguishable from broken.

The candidate inversion: keep `workflowVersion` as a **measured dimension inside** the group,
exactly as §18 already does for `contextKey`, and add a gate requiring dominance to hold
within every version present. Three consequences, and the second and third are why this is
worth the disruption:

- Churn stops destroying evidence. A default that survives three prompt revisions is
  strictly stronger evidence than one observed inside a single revision; the current design
  discards its best available signal as contamination.
- **Dominance reversal across versions becomes a finding** — which is the circuit-breaker
  demotion §2 explicitly records as absent, obtained as a by-product rather than as post-MVP
  shadow mode. See _Recommendation demotion on regression_ above; this may subsume it.
- G2's claim gains a second leg: diversity across situations _and_ across system versions.

The real cost, stated so it is not discovered later: a version bump can genuinely change what
a decision means, and this design would blend two different decisions under one group. That
case is not silent — it surfaces as a reversal — but "surfaces as a finding" is weaker than
"cannot happen", which is what splitting buys today. The trade is deliberate and is the whole
decision.

Not a Phase 1–3 change. §18 and §19 are load-bearing for every fixture already written.

### Ship the gate verdict as a finding, not only the recommendation

**Source:** premise review, 2026-08-16. §19 reporting rule.

`SUPPRESSED` is currently a terminal state with no payload beyond which gates failed. But
"50 samples, all in one `contextKey`" is a **finding today** — it says the agent kept meeting
the same situation and that repetition is being mistaken for evidence. That is worth telling
a caller at volume 50, with no recommendation emitted and no epistemic claim made.

Pairs with _`contextKey` is an onboarding wall_ below, which proposes the same surface from
the onboarding side ("17/30 samples · 3/5 contexts"). They are one feature: a gate verdict
that carries a **distance and a diagnosis** instead of an absence. Recorded separately
because the arguments are independent — one is about teaching a new user, this one is about
the product having something true to say in the state it will spend most of its life in.

Thresholds unchanged. This adds no claim; it reports the shape of the evidence already
computed in §18.

### The thesis has no falsification criterion

**Source:** premise review, 2026-08-16. §1, §2, Phase 0 exit.

Phase 0 is recorded complete on the grounds that "all nine fixture groups produce agreed
verdicts" — against fixtures written by the same people who wrote the thesis. In this
project's own vocabulary that is a **green that lies**, one level above the code: the
analyzers are falsifiable and well tested, the premise they serve is not.

The premise is also never stated in one sentence; it is distributed across §1, §2, §18 and
§19, and a claim spread over four sections cannot be contradicted. A single line would fix
both — roughly: _for a recurring agent decision, option dominance that persists across varied
contexts is evidence the decision can carry a deterministic default with a named escape
hatch_ — followed by what observation would refute it. The honest refutation is a group that
clears G1–G5, whose default is adopted, and whose attested success rate then drops.

The MVP cannot run that test; §2 already concedes there is no demotion mechanism. State the
criterion anyway. A thesis with a stated, currently-unrunnable falsification is honest; one
with no criterion at all is unfalsifiable, which is the failure mode §2 exists to prevent
everywhere else.

### §1's fourth question invites the claim §2 forbids

**Source:** premise review, 2026-08-16. §1 vs §2, same document.

§1 asks _"Can part of this probabilistic behavior become deterministic software?"_ §2 forbids
_"This decision does not require an LLM."_ These are the same sentence at different
confidence levels, and §1 is the one on the README-facing side. The document argues with
itself, and the version a reader meets first is the forbidden one.

A reframing that keeps the product and drops the counterfactual: _"Which of these decisions
do we have enough evidence to stop guessing about?"_ Same loop, same analyzers, no claim
about what would have happened otherwise.

This is also the commercial gap in miniature. The paper cited above sold on >70% cost
reduction — a counterfactual claim LenGentic has structurally banned itself from making. The
resolution is to move the pitch to evidence quality, which is claimable and which nothing in
the crowded observability layer currently occupies. Not to weaken §2.

Documentation-only, and the smallest item here.

### The five thresholds are undefended

**Source:** premise review, 2026-08-16. §19.

`30 / 5 / 90% / 90% / 80%` are load-bearing, configurable, and given without provenance. For
a product whose entire position is epistemic humility, five unexplained magic numbers at the
exact point where the claim is made is the one place it does not apply its own standard.

Not asking for derivation — there is no data to derive from, and inventing one would be worse
than admitting none. Asking for a paragraph in §19 saying these are **defaults, not
findings**, naming what evidence would justify each, and stating that a caller who changes
them changes what the recommendation means. Cheap, honest, and it pre-empts the first
question any reviewer asks.

### One structurally independent attestation in the demo

**Source:** premise review, 2026-08-16. §14's "marking its own homework", §25.

§14 concedes the Playground both generates decisions and grades them, and requires that this
be visible via `outcomeAttestedBy`. Honest, and correctly handled. The consequence it does
not draw: **every attested rate in the demo is synthetic**, so the one input the entire design
depends on is the one thing §25 never demonstrates.

One scenario would fix it — a decision whose `outcome` comes from a real process result, a
test exit code or a compile result, rather than a scripted verdict. No new infrastructure, no
schema change, `outcomeAttestedBy` stays `CALLER`. It is also the honest version of the
coding/QA beachhead argument recorded above: not "this domain is best" but "here is the
attestation actually working end to end, once."

Phase 6 scenario work. Recorded now because by then the scenarios will be written and adding
a differently-shaped one will look like scope creep instead of the point.

---

## Discovered while wiring the dumbzone detector (2026-08-16)

`.claude/hooks/dumbzone-detector.mjs` warns when session context passes 100K/120K/150K tokens,
`.claude/skills/session-handoff/` writes the continuation brief, and
`.claude/hooks/inject-session-handoff.mjs` injects it on the next `/clear`. Two gaps were left
open deliberately.

### Nobody measures what a lane costs in context

**Source:** observed while choosing where the detector could fire.

`UserPromptSubmit` does not fire inside a subagent, so a lane cannot detect its own dumb zone
and the Coordinator never learns how much window a packet consumed. `SubagentStop` receives
`agent_id`, `agent_type` and a transcript path, so the last assistant turn's `usage` — the same
figure the detector already reads — could be appended to `.artifacts/telemetry/lanes.jsonl` per
dispatch, at the cost of one hook.

This is the missing half of _`pnpm lanes decide` has no cost model_ above. That entry names
"dispatch tokens plus review plus integration" as unmeasured and points at the same JSONL file;
this is the mechanism that would measure the first term, and a packet that repeatedly lands a
lane past 100K is also the packet that was sliced too wide. Do it as one change with R12, not
separately, and inherit R12's trigger: **≥20 dispatched batches with both modes represented.**
Instrumenting earlier is cheap, but fitting anything to it is not.

### The write half is model-in-the-loop, and a dead session writes nothing

**Source:** stated when the detector was built, recorded so it is not rediscovered as a defect.

Injection is automatic; writing is not. A session that runs to 140K and is closed without
anyone invoking `session-handoff` leaves nothing to inject, and the hook cannot write the brief
itself — a deterministic script has no model. The detector makes saving cheap; it does not save.

Two mechanisms exist and were both rejected for now, with reasons, because the next person to
notice this will reach for them. `Stop` can exit 2 to refuse to end a turn until a brief exists,
and `UserPromptSubmit` can exit 2 to refuse new work in a spent window: both are blocking hooks
in a repository whose own `format-changed.mjs` says a hook that can fail a task is a hook that
gets disabled, and both need a marker file to avoid nagging forever. `PreCompact` fires before
auto-compaction and could dump a mechanical snapshot — branch, HEAD, `git status --porcelain`,
the last few assistant turns — which is not a brief but is better than nothing.

**Trigger:** the first time real work is actually lost this way. Not before — the cost of the
gap is currently a guess, and a blocking hook installed against a guess is how the whole
mechanism gets turned off.

---

## Discovered while reproducing DoD #9 (2026-08-16)

Workflow `dod9-routing-repro`, seven agents on throwaway branch `dod9-repro`. Full evidence in
`.artifacts/phase1-validation-2026-08-16.md`. #9 passed; three things it surfaced are recorded
here rather than acted on.

### `pnpm check:routing` — make the seeded-defect run permanent

**Source:** council verdict on #9, 2026-08-16; deferred there, unchanged by the run.

#9 cost seven agents, 852s and 242K subagent tokens to prove once. A permanent script holding a
small set of seeded defects — each with the assertion that does _not_ catch it — would re-prove
the routing chain every phase at near-zero marginal cost, and would catch the case where a new
test accidentally makes a seed visible (which is itself a signal worth having).

Deliberately **not** built during #9: it is scope expansion on the item being negotiated for
cost, and a suite generalising from one sample would encode that sample's accidents. The run
also left the retry path untested — the loop-back for an over-obvious seed never fired, because
attempt 1 was already silent — so the one branch a permanent suite most needs has no exercise
behind it.

**Trigger:** build it when a second seeded-defect run is wanted for any reason. Two samples is
the minimum from which a shape can be abstracted; one is a transcription.

### Misrouting under parallel dispatch is uncovered — blocks parallel in Phase 2

**Source:** council caveat on #9, 2026-08-16; confirmed unaddressed by the run.

#9 proved routing at **N=1, sequential, single worktree**. The actual Phase 2 risk is different:
several lanes in flight at once, each producing handoffs, and a handoff reaching the wrong lane
or a lane acting on another lane's finding. Nothing in #9 touches that.

`pnpm lanes decide`'s fifteen requirements gate **whether** a batch may go parallel. None of
them test whether **routing survives concurrency** — that is a different question wearing
similar clothes, and R3/R7/R10 passing is not evidence for it.

**This item blocks parallel dispatch in Phase 2** (human decision, 2026-08-16). Sequential
dispatch is unaffected and remains the documented default, so this blocks nothing that is not
already an exception a batch has to earn.

**Trigger:** the first batch that `pnpm lanes wave <phase>` returns `parallel` for. Prove
routing across ≥2 concurrent lanes before that batch dispatches — a second seeded defect, in a
second worktree, checking that each handoff reaches its own lane and no other.

**Shape settled 2026-08-16** (human decision). Both expensive extremes were rejected: neither a
full parallel-routing programme nor a blanket sequential Phase 2. The trial is **minimal** —
one run, two worktrees, two **disjoint packages**, after `p2.shared-schema` completes solo.
Later collision-free work parallelises only if all five hold:

1. both tasks route correctly,
2. commits remain independent,
3. integration is conflict-free,
4. all tests pass,
5. coordination cost is below the projected elapsed-time saving.

Criterion 5 is the one with no instrument — `pnpm lanes decide` has no cost model
(see _`pnpm lanes decide` has no cost model_ above), so it is a judgement made in the open
rather than a measurement. Say which it was.

The `api`-lane collision in wave 3 (`p2.ingest-endpoint` + `p2.runs-api`, flagged by
`pnpm oracle waves`) is **serialised regardless of the trial's outcome.** R7/R8 do not catch
it because the collision is directory-level, not file-level.

---

## Discovered while framing 5a (2026-08-16)

The execution order was amended at the Phase 1 gate — see the amendment in `MVP_PLAN_V3.md`
Part III. 5a is Phase 5 waves 1–3, pure functions over fixtures, and runs before Phase 2.
Everything below was surfaced during that framing and is **not** required by the 5a
Definition of Done.

### Two test packets are self-graded — and three are not

**Source:** council finding in `.artifacts/plans/phases-2-7-execution-plan.md` §6b, then
checked against `scripts/oracle/graph.json` on 2026-08-16.

The council named `p2.integration-tests`, `p6.seed-repro` and "all of Phase 7 wave 1" as
packets where Validator authors the evidence and then issues the verdict on it. **Only two of
those are true.** `p2.integration-tests` and `p7.e2e` own `platform/api/test/**`, so Validator
writes the test code. `p6.seed-repro`, `p7.regression` and `p7.docker-smoke` own `.artifacts/**`
only — they run documented commands and write a report, which is what a validator is for. Do
not "fix" the last three; nothing is wrong with them.

The fix for the two real ones is mechanical and adds two nodes: flip `owner` to `builder`,
then add `p2.integration-falsify` and `p7.e2e-falsify`, each owned by `validator`, allowed
`.artifacts/**` only, `needs` the packet it grades. This matters most at **E2E 4**, the silence
case — the test that is supposed to prove the product has judgment is the one that must not be
graded by whoever wrote it.

Deferred out of 5a because these are Phase 2 and Phase 7 packets and §8 forbids expanding the
active phase. 5a's own separation already holds without any change: `p5.negative-fixtures` owns
`fixtures/** test/**` and the analyzer packets own `src/**`, so an analyzer Builder physically
cannot edit the fixtures it must satisfy.

**Trigger:** the Phase 2 frame. Do it before `p2.integration-tests` is dispatched, not after.

### Council findings deferred out of 5a

**Source:** `.artifacts/plans/phases-2-7-execution-plan.md` §6b, five-advisor council plus peer
review, 2026-08-16. Full reasoning lives there; this entry exists so the items are not lost
between now and the phase that owns each one.

- ~~**Per-lane `DATABASE_URL`.**~~ **Resolved 2026-08-19**, at the trigger (`p2.prisma-run-step`
  dispatch). R9 compares file paths, so two lane worktrees sharing one Postgres was an
  undeclared shared write surface `check-lane-ownership.mjs` cannot see. `pnpm lanes
worktrees <id...>` now also prints a command that copies the root `.env` into the lane
  worktree with `DATABASE_URL`'s `schema` param rewritten to `lane_<slug>` — same Postgres
  instance, isolated schema per lane; Prisma creates the schema on first `db:migrate`. Fix:
  `scripts/lanes.ts` (`readBaseDatabaseUrl`, `laneSchemaName`, `laneDatabaseUrl`), covered by
  the existing `pnpm check:lanes` suite (38/38 green, unchanged count — no new scenario added,
  this is a printed-command change, not new gate logic).
- **`pnpm lanes worktrees` prints a comment, not a command.** It emits `current.json` as a `#`
  block for a human to hand-type. No lane file means no enforcement, silently — the worst
  available failure mode. Roughly five lines in `scripts/lanes.ts` case `'worktrees'`.
  _Does not apply to 5a — its waves are 1, 1 and 2 packets and the last two collide on
  `src/**`, so it is sequential with no worktrees._ **Trigger:** the first worktree.
- **The repair loop has no ceiling.** "One bounded repair attempt" never defines bounded, and
  re-validates only the failing criterion. Proposed: bounded = one Builder dispatch; re-run the
  whole DoD after any repair; hard stop to the human after two Diagnostician cycles on one
  criterion. **Trigger:** the first repair, in any phase. Cheap enough to settle at the 5a gate
  if one occurs.
- **Tester contradicts its own agent file.** `.claude/agents/tester.md` says rare and never per
  packet; the delivery plan schedules Tester (opus) on every behavior-class wave, and Phases 3,
  5, 6 and 7 are almost entirely behavior class. Pin it to phase gates. **Trigger:** the 5a
  gate — 5a _is_ a phase gate, and it is the thesis-critical one, so Tester running there is the
  intended case rather than the cost problem.

  **Amended 2026-08-16, 5a step 0.** "Pin Tester to phase gates" stands. The last sentence does
  not. `docs/decisions/0004-no-tester-at-the-5a-gate.md` skips Tester at the 5a gate specifically,
  on a ground this bullet never weighed: 5a has no running system for Tester to attack, so its
  job there reduces to shifting thresholds, which is a threshold-binding spec. The exception is
  narrow and paid for — if that script is not landed by the gate, Tester runs. Tester returns at
  the 5b gate, where the analyzer sits behind an endpoint.

- **`docs/PARALLEL_EXECUTION.md` §2 is stale.** It says Validator ships as `opus` and recommends
  `sonnet`; `.claude/agents/validator.md` already says `sonnet`. Documentation only.
- **`env.docker`'s note in `graph.json` is stale.** It reads "BACKLOG.md records Docker + WSL2 as
  not installed", which this file resolved on 2026-08-16. `pnpm oracle unblock` therefore reports
  a phantom root cause and `oracle status` still shows Phase 1 at 10/14. Two-line fix, deferred
  only because it is outside the 5a change.
- **The delivery plan is unreadable to a stranger.** R1, R6, R9, R11, R12, R15, OD-5, §23, G2 and
  D4–D9 are cited as load-bearing and defined nowhere in that file. Add a one-line gloss at first
  use. **Trigger:** `p7.readme`, where the portfolio-reader audience becomes the point.

---

## Discovered computing the gate expectation grid (2026-08-16, 5a step 0)

Two agents independently computed a five-gate grid over `D1`–`D9` from the raw fixture inputs,
with `spike/aggregate.ts`, `spike/gates.ts` and the fixture `expect` blocks withheld. Both
grids agree cell for cell. Provenance and full findings:
`.artifacts/evidence/5a/gate-expectation-grid.md`.

Two of the findings were absorbed into 5a because each was the only way to verify a Definition
of Done item that already existed — `D10` for "names every failing gate", `D11` for
"`attestedSuccessRate` is null, never 0". The four below are not required by any Definition of
Done item and are deferred.

### `spike/fixtures/decisions.json` declares a `$schema` that does not exist

**Source:** grid computation A.

The file declares `"$schema": "./decisions.fixture-format.md"`. `spike/fixtures/` contains only
`decisions.json`. Either the format spec was never written, or it was deleted, or it lives
elsewhere under another name. A pointer to nothing is worse than no pointer — it reads as
though the expansion semantics are documented somewhere.

Matters at graduation: the fixture rows are run-length encoded with an implicit round-robin
`contextKey` assignment, and that expansion rule is currently inferred from a `$comment` plus
`spike/expand.ts`. **Trigger:** `p5.negative-fixtures`, which graduates these fixtures. Either
write the format note or drop the `$schema` key.

---

## Discovered reviewing an external method against the harness (2026-08-16)

Full review: `.artifacts/reports/matt-pocock-kb-review-2026-08-16.md`. Source note:
`docs/research/2026-08-16-matt-pocock-ai-engineering.md`. The review closed two gaps
directly — research notes and ADRs now have homes — and left these three.

### An outside method agrees that lane cost is unmeasured — and it does not move the trigger

**Source:** review of `docs/research/2026-08-16-matt-pocock-ai-engineering.md`, 2026-08-16.

The note's §11.1 lists `tokenCost` and `elapsedMs` as required per-iteration fields, and
§15 lists "context health and token-cost telemetry" as a thing to build. This repository
already knows: **`BACKLOG.md:249`** (R12's "benefit exceeds overhead" is a count heuristic
over an unmeasured quantity, deferred behind ≥20 dispatched batches with ≥5 parallel) and
**`BACKLOG.md:655`** (`UserPromptSubmit` does not fire inside a subagent, so the
Coordinator never learns what a packet cost; fix named as a `SubagentStop` hook appending
`usage` to `.artifacts/telemetry/lanes.jsonl`).

Both entries stay deferred on their existing triggers. The reason is the point of this
entry: §11.1 and §15 are labelled **"El/LenGentic extension"** in the note's own text.
They are this repository's output, not outside evidence. Reopening a named deferral on the
strength of a mirror is how a trigger quietly stops meaning anything.

**Trigger:** unchanged — whichever of `BACKLOG.md:249` or `:655` fires first. This entry
adds no new one.

### Dogfood the harness through the product's own schema

**Source:** review of `docs/research/2026-08-16-matt-pocock-ai-engineering.md` §11.1,
2026-08-16.

That section's per-iteration record — `runId`, `workflowVersion`, `contextKey`,
`parentEvidenceIds[]`, `tokenCost`, `status` — is LenGentic's product model pointed at
LenGentic's own delivery harness. A dispatch decision is an `execution_strategy` Decision
(§29). A lane handoff is an attestation. `pnpm lanes decide` is a deterministic evaluator.
The shapes already line up because both were designed by the same person for the same
reason.

Value if built: the harness becomes a telemetry source that is **structurally independent**
of the Playground, which is exactly what the existing entry _One structurally independent
attestation in the demo_ asks for. A portfolio reader sees the product observing its own
construction.

Cost: it is a second instrumented system to maintain, and `.claude/**` is in `graph.json`'s
`alwaysForbidden` list precisely so the harness and the product stay apart. Wiring product
telemetry into the harness is not a small architectural question — it may violate the
boundary that `pnpm check:isolation` exists to protect.

**Trigger:** `p7` portfolio work, and only if `p6` scenarios have not already produced a
structurally independent attestation source. Not before Phase 5 makes the analyzer real.

### `CLAUDE.md` is 187 lines and pays that on every turn

**Source:** review of `docs/research/2026-08-16-matt-pocock-ai-engineering.md` §3.4 and
§4.1, 2026-08-16.

The note's rule for an always-loaded file is a one-sentence description, the non-default
package manager, non-standard commands, and "only rules relevant to virtually every task".
`CLAUDE.md` carries twelve sections. Several bind narrowly: **Types** binds work crossing a
module boundary, **Product claims** binds analyzer and recommendation work, **Dispatch**
binds the Coordinator at a wave boundary. A session that runs one command and reports the
result pays for all three.

The instrument is the note's §4.1 no-op test: if deleting a sentence would not change agent
behaviour, delete it. The counter-rule from the same section is why nothing was cut here —
"Do not shorten useful behavior into ambiguity; delete no-ops rather than merely
compressing wording." A line count is not evidence that a rule is a no-op.

Recorded rather than acted on because the audit is judgement, not a script, and because
moving a rule behind a pointer trades context load for the risk that it stops being read.

**Trigger:** the first time a session demonstrably misses a `CLAUDE.md` rule that was in
context the whole time — that is evidence of dilution, and dilution is the argument for
cutting. Or `p7.readme`, where the file gets a stranger-facing pass anyway.

### `agent-activation.json` says "Disjoint by construction" and two pairs are not

**Source:** role-existence audit of the nine agents, 2026-08-16.

`$responsibilitiesComment` opens with "Disjoint by construction." Two pairs are not:

```text
runner    [command-execution, raw-evidence, exit-codes]
validator [command-execution, raw-evidence, exit-codes, adversarial-cases,
           false-green-detection]          -> runner is a strict SUBSET of validator

tester    [adversarial-cases, false-green-detection, negative-coverage]
validator                                  -> two of tester's three are validator's too
```

`scripts/lanes/selftest.ts:383` scenario 11 is the only disjointness assertion, and it
compares **reviewer against watchdog only**. Nothing checks the other thirty-four pairs, so
the sentence claims a property the harness does not test.

**The overlap is correct and must stay.** Three lines above, `$capabilitiesComment` explains
why: capabilities resolve to "the FIRST agent file that exists", so
`execute: [runner, validator]` and `adversarial-test: [tester, validator]` make `validator`
the deliberate fallback for both. Deleting `runner.md` and `tester.md` collapses the roster
to §21's four-agent shape with no other edit — which is exactly the reversibility
`docs/decisions/0001-nine-agent-roster.md` relies on for its detection condition.

So the defect is the sentence, not the data. "Disjoint by construction" should read as what
is actually true: reviewer and watchdog are asserted disjoint; validator deliberately
supersets runner and tester so the roster can collapse without a rewrite. As written, a
future reader who takes the comment at face value could "fix" the overlap and silently
remove the fallback.

Documentation only — no behaviour changes either way. Deferred because it is outside the
review that found it, not because it is uncertain.

**Trigger:** the next edit to `.claude/rules/agent-activation.json` for any reason, or the
`reflector` pass that evaluates whether the nine-agent roster earned its keep — that pass
reads this exact block.

---

## Environment prerequisites (not backlog — blocking)

- ~~**Node.js v21.0.0**~~ — resolved 2026-08-14. Node 24.19.0 LTS and pnpm 11.21.0 are
  installed and the whole toolchain runs on them.

- ~~**Docker is not installed, and neither is WSL2.**~~ — resolved 2026-08-16. WSL2 with an
  Ubuntu distro was already present; only Docker Desktop was missing. Docker 29.7.2 and
  Compose v5.3.1 now run, `docker compose up --wait` exits 0 with all three services healthy,
  and `pnpm test:integration` passes against a Testcontainers PostgreSQL.

  The warning above was right. Running those files for the first time found three defects in
  code that had been committed and never executed — see _Discovered during the first Docker
  execution_ below. Note for every future phase that adds a container surface: the first run
  is a review, not a smoke test.

## Discovered at the 5a pre-dispatch step (2026-08-17)

### The lane-ownership hook blocks scratchpad writes

**Source:** boundary grid computation A, unprompted, mid-task.

`.claude/hooks/check-lane-ownership.mjs` rejected a write to the session scratchpad — a path
outside the repository entirely — as being outside lane `p5.engine-pkg`'s surface. The agent
worked around it through Bash and disclosed the incident.

Any agent that uses the scratchpad while a lane file is present hits this, and the workaround
is "use a different tool", which is exactly the shape that gets a hook switched off. A path
that resolves outside the repository is not the lane's business either way. **Trigger:** the
Phase 1 debt wave, alongside the pre-commit hook work, since both touch `.claude/hooks/`.

### `D10` fails two count gates, never a count gate and a ratio gate

**Source:** the adversarial fixture-semantics review, 2026-08-17.

`D10` exists to catch `failedGates = [firstFailure]`, and it does: 12 samples over 2 contexts
fails `G1` and `G2` together. Both are integer-threshold gates. An implementation that
evaluates every count gate but short-circuits inside the ratio gates `G3`/`G4`/`G5` passes
`D10` unharmed, because `D10` has no failing ratio gate.

Wanted: a row that fails one of each — 12 samples, 8 contexts, 60% dominance fails `G1` and
`G3` — as a strictly stronger discriminator at the same cost. Deferred because the Definition
of Done asks that every failing gate be named and `D10` already makes that falsifiable;
swapping the shape now would rewrite a grid row that two independent computations agreed on.
**Trigger:** 5b, when the analyzer goes behind `POST /v1/analysis/run` and the fixture corpus
is revisited anyway.

### Cited evidence lives in a git-ignored directory

**Source:** the 5a pre-dispatch commit, 2026-08-17.

`MVP_PLAN_V3.md` cites `.artifacts/evidence/5a/gate-expectation-grid.md`,
`.artifacts/evidence/5a/threshold-boundary-rows.md` and
`.artifacts/evidence/5a/fixture-semantics-review.md` as the provenance of the only legal source
of expected values, and `docs/decisions/0004` is paid for by
`.artifacts/evidence/5a/threshold-binding-mutation.md`. `.gitignore:15` excludes `.artifacts/`
entirely, so a clean clone has the citations and none of the evidence.

The convention is deliberate — `CLAUDE.md` says to store detail in `.artifacts/` and return
paths — and it is right for run logs and scratch. It is wrong for the handful of documents the
plan of record cites as provenance. **Wanted:** either a tracked `docs/evidence/` for cited
provenance, or a `.gitignore` exception for `.artifacts/evidence/**`. **Trigger:** the 5a gate,
where a human is asked to accept ADR 0004 as paid on the strength of a file that is not in the
repository.

## Discovered building the negative fixture suite (2026-08-17, 5a wave 2)

### No `R` fixture binds the "or records an Error" half of §20.2

**Source:** the wave-2 Builder, which could not file it — `BACKLOG.md` is outside its lane.

§20.2 emits when the result is `FAILED` **or** records an Error. Every one of `R1`–`R5`
expresses failure through `outcome` alone; none has an `outcome: SUCCESS` row carrying a
non-null `errorType`. A wave-3 implementation that reads `outcome` and ignores errors passes
all five, and half the condition graduates unexercised.

This is the same shape as the `D10`/`D11` findings — a Definition of Done sentence with no
fixture that can falsify it — but it differs in one way that decides the disposition: the 5a
Definition of Done asks that `R4` and `R5` both emit, and it does **not** assert the error
branch. Absorbing it would mean reopening `fixtures/**` after the wave that owns it has merged
and been hashed, which is the one thing the wave split exists to prevent.

So it is deferred, and the cost is named instead of hidden: `p5.repeated-failed` is briefed to
implement both halves, and nothing in 5a can prove it did. **Trigger:** 5b, where the analyzer
goes behind `POST /v1/analysis/run` and the fixture corpus is revisited anyway — or
`p6.scenario2`, if that scenario produces a tool call that errors without a `FAILED` outcome,
whichever comes first.

## Discovered at the 5a validation gate (2026-08-18)

### `MIN_CONSECUTIVE_FAILURES` is the one threshold with no injection path

**Source:** independent threshold-injection audit at the 5a gate —
`.artifacts/evidence/5a/threshold-injection-audit.md`. Found while verifying
`MVP_PLAN_V3.md:2217-2218`, "every threshold is injected rather than read from a module-level
constant".

`src/repeated-failed-action.ts:33` holds `const MIN_CONSECUTIVE_FAILURES = 3`, and
`detectRepeatedFailedActions` takes no config parameter. No test binds a different value, so
unlike the five gate thresholds this one cannot be shifted to prove a comparison is really
bound. The five gate comparators are clean: they read `config.*` only, `countGate`/`ratioGate`
take `threshold` as a bare argument with no fallback, and nothing in `src/gates.ts` references
`DEFAULT_CONFIG`.

Deferred because the 5a checkbox is scoped by its own acceptance criterion at
`MVP_PLAN_V3.md:2219-2222`, which names **the five gate comparisons** and nothing else, and
because §20.2 states "three consecutive" as a fixed condition of the pattern rather than as a
tunable. Under that reading `MIN_CONSECUTIVE_FAILURES` is part of the definition of a repeated
failed action, not a threshold on one. **Assumption recorded, not escalated** — the competing
reading of "every threshold" would widen 5a's scope, and the acceptance criterion is the tighter
authority.

Worth doing when a deployment wants to tune the streak floor, or when a `B6` boundary group is
wanted for §20.2 the way `B1`-`B5` exist for the gates. Ruled out already: moving it into
`AnalyzerConfig` now, because that changes a frozen 5a type after both analyzer packets landed
and buys nothing the current DoD asks for.

### Conflation detection is shape-identity, not provenance

**Source:** Builder's own stated risk on bounded-recovery attempt 2, commit `5af3b87`, at the 5a
gate. Evidence: `.artifacts/evidence/5a/minority-context-concentration-conflation-mutation.md`.

`conflatedWithCounterexamplesProblems()` (`test/grid/assert-against-grid.ts:309`) catches a
`minorityContextConcentration` conflated from `counterexamples` only when the two per-context
groupings are **exactly identical**. A conflation that adds or drops one entry, or that merges a
real minority-`FAILURE` row in alongside the wrong ones, would not trip it. That is enough to
bind `MVP_PLAN_V3.md:2213` and enough to reproduce the validator's attack on `D7` and both `D8`
rows, which is what the packet was opened for.

Deferred because the general fix is provenance tracking on `ContextConcentration`, and that is a
type change in `src/**` — outside the recovery packet's `allowed_paths`, and a frozen 5a type
after both analyzer packets landed. Ruled out already: widening the packet's paths to do it
anyway. Worth doing if 5b's rendering work reopens `ContextConcentration` for another reason.

### `gates:full` on every commit costs minutes, dominated by isolation Arm 1

**Source:** Builder's `follow_up_required` on `p1.debt.precommit`, commit `4876287`, Phase 1
carried debt. Evidence: `.artifacts/evidence/1/precommit-hook-proof.md` and the four `.log`
files beside it.

`.husky/pre-commit` runs `pnpm gates:full`, so every commit pays `check:isolation` Arm 1 — a
full `pnpm install` + build + test in a temp checkout with `playground/` removed. Coordinator
re-measured it independently at `4876287`: `pnpm gates` exit 0 and `pnpm check:isolation` both
arms PASS, but Arm 1 is the multi-minute term and it answers a question whose answer changes
only when an import changes.

Implemented as specified on purpose. `MVP_PLAN_V3.md` §7 names `gates:full` the pre-commit
tier, and "do not redesign the approved MVP while implementing it" governs — the lane's job was
to build the tier the plan names, not to pick a cheaper one.

Worth doing when the cost is actually felt: cache the Arm 1 install, or gate Arm 1 on whether
the diff touches an import or a manifest, leaving `pnpm gates` on every commit and the full arm
on push and in CI. Ruled out already: substituting `pnpm gates` for `gates:full` in the hook,
which silently retires the only enforcement of §4's isolation contract and reads as green.

Not filed: the Builder's second candidate, a worry that `.husky/prepare.mjs`'s `existsSync('.git')`
guard might miss git worktrees. It does not — in a worktree `.git` is a file, and `existsSync`
is type-agnostic. No gap, so no entry.

### The secret scanner cannot see a secret staged into the scanner itself

**Source:** Coordinator review of `p1.debt.secrets`, commit `40f1643`, Phase 1 carried debt.
Evidence: `.artifacts/evidence/1/p1.debt.secrets.md`, and `scripts/check-secrets.ts:78` —
`scanLine()` returns early on `file === SELF_PATH`, and `scanTree()` skips the same path.

`scripts/check-secrets.ts` holds seven credential-shaped pattern literals, so it would flag
itself on every run. The lane solved that with an explicit path allowlist and said so in its own
header: "the honest fix is 'don't scan the scanner', not 'weaken the pattern so it can't see its
own definition'." That call is right, and the alternative — filing the patterns down until they
no longer match themselves — would have degraded detection everywhere to fix one file.

The residue is that **both** modes skip the file, so a real credential pasted into
`scripts/check-secrets.ts` is invisible to staged-diff mode and to `--sweep` alike. One file in
the repo is unscannable, and it is the file a future maintainer edits while thinking about
secrets.

Small, and not urgent: the surface is one file that only changes when the pattern set changes.
Worth doing if the scanner grows past its current single file — scan self but skip only the
lines between explicit `check-secrets:allow-start` / `-end` markers around the `PATTERNS` array,
which shrinks the blind spot from a file to a block. Ruled out already: dropping the allowlist
without a replacement, which makes every run red and trains everyone to `--no-verify`.

### Secret detection is a curated pattern set, not entropy analysis

**Source:** Builder's `follow_up_required` on `p1.debt.secrets`, commit `40f1643`, Phase 1
carried debt.

`scripts/check-secrets.ts` matches seven named vendor token formats — AWS access key ID, GitHub,
Slack, Google API key, OpenAI/Anthropic-style `sk-`, PEM private-key block, JWT shape. Verified
live: all seven fire on a planted fixture, and a full `--sweep` over every tracked file reports
0 findings, so the set costs no false positives today.

What it does not catch is a high-entropy string with no recognizable vendor prefix — a database
URL with an inline password, a bare 40-character hex API token, a `.pem` pasted without its
header. A first-draft generic Bearer-token pattern was cut during the build precisely because it
false-positived on `scripts/lanes/selftest.ts:1116`, an existing structured-logging redaction
fixture. That is the real trade-off, not an oversight.

Deferred because the honest upgrade is `gitleaks` or `trufflehog`, which needs either an npm
dependency (`package.json` and `pnpm-lock.yaml` are outside this packet's `allowed_paths`) or an
external binary every developer and CI runner must install. Worth doing when telemetry payloads
with credential-shaped fixtures start landing in Phase 2, which is the point OD-6 itself names as
the reason this could not wait.

## Discovered designing the cross-reference checker (2026-08-18)

### Defect 1 — "validation gate" vs "human approval gate" — is meaning drift, and no string method reaches it

**Source:** `docs/specs/2026-08-18-cross-reference-checker.md:59-74`, which classifies it out of
scope and owes this entry (spec implementation step 8). Original observation: the 5a gate,
2026-08-18.

`CLAUDE.md` `## Plan discipline` calls a phase boundary a **validation gate**; the plan's phase
prose reads in places as a **human approval gate**. Nine different phrasings across the two
documents say versions of the same thing with different force. An agent that reads the wrong one
either stops for permission it does not need, or advances past a boundary that wanted a human.

It is filed here rather than built because **it defeats every method the checker has**. String
matching cannot compare nine phrasings. Key comparison needs a key, and there is none — the two
documents never name the same field. Generation cannot help either: neither side is derived from
the other, so there is no single source to regenerate from. Any check written for it would pass
whatever it was written against, which is the unbindable-checkbox failure the 5a recovery was
for — `MVP_PLAN_V3.md:2213` was read by no test at all and still sat checked.

Reopens when either document is rewritten such that one side becomes generated from the other, or
when a third occurrence of the drift causes real wrong work. Until then the mitigation is the one
already applied: the human answered it as trigger 6 at `34d9fc5`, and `CLAUDE.md` now states the
answer once, in one place.

### The product half — a decision graph inside LenGentic — is out of scope, and revival is trigger 2

**Source:** human decision 2026-08-18, at the first question of the decision-graph design loop.
Recorded in `docs/specs/2026-08-18-cross-reference-checker.md:15-23`.

The original request had two halves. The dev-harness half became the cross-reference checker
spec. The product half — a decision graph _inside_ the product, recording and linking the
decisions LenGentic itself observes — was cut.

The reason it was cut is that it is not new work: LenGentic already **is** a decision-observation
system. §18 aggregates by group key, §19 gates, §20.1 collects counterexamples, §21 renders.
Those sections are approved and unbuilt. Building a second decision-recording mechanism beside
them, while the first one is still being implemented, is redesigning the approved MVP during
implementation — forbidden by `CLAUDE.md` `## Plan discipline`.

**Anyone reviving this reaches the human first.** It materially changes approved product scope,
which is escalation trigger 2. It is not a packet a coordinator may dispatch on its own judgement,
and the fact that it is written down here is not approval to build it.

Reopens only after §18–§21 are built and shipped, and only if the shipped thing demonstrably
fails to record something a user needed — which is evidence this entry does not have today.

### `entityId === runId` consistency check for run events — dropped at S4, re-add only with a citation

**Source:** Recovery of `p2.shared-schema` at `c39f4d2`,
`.artifacts/evidence/2/wire-contract-recovery.md:169`. **Trigger:** `p2.ingest-endpoint`, or any
future §12 amendment.

`parse.ts` used to reject a run event whose `entityId !== runId`. The rule appears nowhere in
§12/§13, so S4's remedy was "cite or drop" and it was dropped — the wire contract currently does
not enforce it. It is a defensible inference; per ADR 0006's own reasoning, re-adding it later
narrows what the wire accepts, so if it comes back it needs a plan citation (or an ADR) and its
own rejection code — not `INVALID_PAYLOAD`, which §12 reserves for Zod payload failures.

### Self-parent (`parentStepId === entityId`) cycle detection — dropped at S4; already a read-time candidate

**Source:** Recovery of `p2.shared-schema` at `c39f4d2`,
`.artifacts/evidence/2/wire-contract-recovery.md:171`; same idea as the architect brief's own
backlog item (`.artifacts/plans/2-wave1-architect-brief.md:764-771`, "`parentStepId` cycle
detection at read time"). **Trigger:** `p2.runs-api` (read-time), or a §13 amendment (wire-time).

`parse.ts` used to reject a `step.started` whose `parentStepId === entityId`. No §12/§13 citation
exists, so it was dropped from the wire contract. The architect brief already flags cycle
detection as a read-time concern — one detector at read time covers self-parent as the trivial
case and true cycles as the general one, which ingestion-time checking never could. Do not
re-add it at the wire without a plan citation.

### Merge state is rehydrated across requests, and `completionFieldOrigins` must survive the round trip

**Source:** Architect ruling on the `p2.merge-rules` completion-field repair, 2026-08-18 (lane
`lane/p2.merge-rules`, HEAD `3d0696d`). **Trigger:** `p2.ingest-endpoint` only — narrowed
2026-08-19, storage half closed by `p2.prisma-run-step` at `ce2b8f5`/`42cbe55` (see below).

Order-independent completion-field merging needs per-key provenance — which (`occurredAt`,
`eventId`) last wrote each key — carried in `EntityMergeState` as `completionFieldOrigins`. Inside
one `mergeEvent` fold chain that is free. Across requests it is not: if the ingest endpoint loads
state from Postgres, merges, and writes back **without** persisting the origins map, every key's
origin resets on the next batch and the last-arriving batch wins per key again — the exact ADR 0007
§3 violation the repair removes, reintroduced one layer up and invisible to `merge-rules.spec.ts`,
which never crosses a process boundary.

**Closure condition (a), storage half, is met.** `p2.prisma-run-step` added
`completionFieldOrigins Json?` to `Run` and `Step` (migration
`20260819080115_run_step_completion_origins`, commit `ce2b8f5`), doc-corrected at `42cbe55` after
a Reviewer pass caught the comment misdescribing the key structure (fresh eyes: it would have
reintroduced this exact bug one layer down if followed literally — see the new entry below).
Column name, shape (`Json?`, mirrors `metadata Json?`) and doc comment now match
`EntityMergeState.completionFieldOrigins` at `merge-rules.ts:56-60,76`.

**Still open — the only remaining condition:** the test half of (a) — a test that merges two
completion events carrying disjoint keys in two separate requests, in both arrival orders, and
asserts one final state — plus the actual read/write wiring at the ingest endpoint. That is
`p2.ingest-endpoint`'s packet, not this one. Ruled out already: storing provenance inside
`completionFields` itself, which leaks merge bookkeeping into the value the persistence edge maps
(`CLAUDE.md` `## Types`).

### `REQUEST_ERROR_CODES` is half a contract — the endpoint must confirm the names and land the response shape

**Source:** Reviewer finding SC-A on `c39f4d2` (per-node contract review, 2026-08-18).
**Trigger:** `p2.ingest-endpoint`.

`platform/shared/schema/ingest.ts:43-47` exports three request-level code names
(`BODY_TOO_LARGE`, `INVALID_JSON`, `INVALID_BATCH`). `MVP_PLAN_V3.md:530-533` names those
rejections in prose only — the strings are invented, and nothing binds them to a response:
`IngestResponseSchema` has no request-level error arm, so `p2.ingest-endpoint` still invents
the HTTP-400 body shape. On the record: the same commit dropped two rules for lacking a
citation (S4) while adding these three uncited names — both moves were directed by review, so
this is a naming decision the endpoint packet must **confirm, not inherit**. Closes when the
endpoint lands the 400-body schema in `platform/shared/schema/**` (it is wire contract) using
these names or replacing them in the same commit, with a test binding code to body.

### `merge-rules.ts` per-key provenance drops 12 `Object.prototype` key names, silently

**Source:** Fresh Tester re-verification of the `p2.merge-rules` order-independence repair,
commit `f9443a4`, 2026-08-18 (agent `aa6430a1ab6589c69`). **Trigger:** whichever packet gives a
caller control over `metadata` key names flattened into `fields` — likely `p2.ingest-endpoint`.

`nextOrigins`/`nextFields` in `mergeEvent`'s completion branch are plain `{}` objects. A key
named `toString`, `constructor`, `hasOwnProperty`, `valueOf`, `__proto__` (12 total —
`Object.prototype`'s own names) reads back the **inherited** prototype member instead of
`undefined` when probed with `nextOrigins[key]`, so the provenance guard falls through to
`compareCompletionOrder(incoming, <prototype member>)`, computes `NaN`, and `NaN > 0` is
`false` — the key is silently dropped: no value written, no origin recorded, no error. The
start branch (whole-record replace) is unaffected — same input keeps all 12 keys there.
Regression introduced by the per-key-provenance repair itself: the prior shallow-spread
implementation (`{...base.completionFields, ...completionEvent.fields}`) preserved these keys,
since object spread uses `CreateDataProperty` and never consults the prototype chain.

**Not reachable today.** Completion payload top-level keys are the closed set `{status,
metadata}` (`platform/shared/schema/run-events.ts:17-20`, `step-events.ts:18-20`); a
caller-controlled key name only reaches `fields` if some future packet flattens `metadata`'s
contents into the top level before folding. No prototype pollution occurs — `{}.polluted`
stays `undefined` in the tester's probe.

Closes when whichever packet makes `fields` keys caller-controlled either fixes
`nextOrigins`/`nextFields` to `Object.create(null)` (or gates lookups with
`Object.hasOwn`) in the same commit, or the wire contract stays closed-set forever and this
entry is closed as "never reachable" with that citation.

### `merge-rules.ts` completion tiebreak resolves by eventId, not by time, on sub-millisecond ties

**Source:** Same Tester pass as above, commit `f9443a4`. **Trigger:** any packet touching
completion timestamp precision — likely `p2.ingest-endpoint` or a future `TimestampSchema`
tightening. Pre-existing behavior, not introduced by this repair.

`TimestampSchema = z.iso.datetime({ offset: true })` (`platform/shared/schema/primitives.ts:8`)
accepts sub-millisecond precision (e.g. `.000100Z` vs `.000900Z`), but `compareCompletionOrder`
compares via `Date.parse`, which truncates to whole milliseconds. Two schema-valid completions
900µs apart truncate to an equal instant and fall to the eventId tiebreak — the genuinely
**earlier** event can win if its `eventId` sorts greater. `MVP_PLAN_V3.md:505-506` says "last
writer wins by `occurredAt`"; ADR 0007 scopes the eventId tiebreak to an "identical"
`occurredAt`, which sub-ms-truncated-to-equal is not. Deterministic (both arrival orders agree,
so ADR 0007's order-independence purity claim is not violated) — this is a §12 semantics gap,
not an ADR 0007 violation. Closes when `TimestampSchema` is tightened to reject sub-millisecond
precision, or the comparator is changed to compare full ISO strings before falling back to
`Date.parse`, with a test at exactly this boundary.

## Discovered designing p2.prisma-run-step's schema (2026-08-19)

### ADR 0005's dedup table has no lane that can write it

**Source:** Architect packet `p2.prisma-run-step`, design step, 2026-08-19. Full design at
`.artifacts/lanes/p2.prisma-run-step-design.md` in lane worktree
`lengentic-lane-p2-prisma-run-step` (not committed — Architect writes no lane code; copy it
out before the worktree is ever removed if the design itself needs to survive).

`p2.prisma-run-step` is the only Phase 2 node whose `allowed_paths` include
`platform/database/prisma/**` (`scripts/oracle/graph.json`), and its packet text says
"Implement only Run and Step" — so it correctly does not add an idempotency/dedup table.
But `p2.idempotency`'s `allowed_paths` are `platform/api/src/**` only (graph.json:567-569) —
no later node can write a migration for the dedup table ADR 0005 assumes exists. **Trigger:**
whichever packet is framed to implement idempotent upsert (work package #3 in Phase 2's
table) — either widen that node's `allowed_paths` to include `platform/database/prisma/**`,
or split a small schema-only sub-node it depends on. Decide before that packet is dispatched,
not while it is running.

**RESOLVED 2026-08-20** — first option taken, by human decision under trigger 3.
`p2.idempotency`'s `own.allowed` now includes `platform/database/prisma/**` and
`platform/database/src/**`, `risk` is `high`, and a `model IngestedEvent` probe blocks the
node until the ledger exists. This item predicted the failure correctly but was reached from
the other end: the gap surfaced first as defect F3 on `p2.ingest-endpoint`, whose Tester
ruled `BLOCKED` naming `schema.prisma` rather than widening its own boundary. Ruling
`.artifacts/evidence/2/f3-ruling.md`; contract correction `docs/decisions/0009`, which
supersedes `0008` §A-7.

### `Run`/`Step` have one `metadata` column but two independently-resolved merge bags

**Source:** Reviewer finding S-C on `p2.prisma-run-step` lane commit `ce2b8f5`, 2026-08-19.
**Trigger:** `p2.ingest-endpoint`.

`EntityMergeState` keeps `startFields` (first-writer-wins by `occurredAt`) and `completionFields`
(last-writer-wins by `occurredAt`) as two independently-resolved bags (`merge-rules.ts:62,65`), and
for both `Run` and `Step` today the sole key of each bag is `metadata`. But `schema.prisma` has one
`metadata Json?` column per model — nowhere to store both the start-winner and the completion-winner
independently. Not `p2.prisma-run-step`'s to fix: `MVP_PLAN_V3.md` §13 lists exactly one `metadata`
field per model, so the schema matches its contract as written; adding a second column is a domain-
model change outside this packet's authority. Already an open question in the packet's own design
note (`.artifacts/lanes/p2.prisma-run-step-design.md:324`, gitignored, not on `main`) — recorded here
so it survives the worktree. Closes when the ingest-endpoint packet either adds the second column (a
domain-model change, likely needs an ADR) or shows one column is sufficient and records why.

### No mechanical check that migration SQL reproduces `schema.prisma`

**Source:** Reviewer finding S-D on `p2.prisma-run-step` lane commit `ce2b8f5`, 2026-08-19.
**Trigger:** `p2.idempotency`, or whichever packet next needs a migration and has write access to
root config.

`platform/database/prisma.config.ts` sets no `datasource.shadowDatabaseUrl`, so
`prisma migrate diff --from-migrations ./prisma/migrations --to-schema ./prisma/schema.prisma
--exit-code` errors out instead of running: `Error: You must set datasource.shadowDatabaseUrl in
your prisma.config.ts if you want to diff a migrations directory.` `pnpm gates` runs `prisma
generate` off `schema.prisma` directly and never reads `prisma/migrations/`, so a hand-edited,
truncated, or missing migration file would pass every gate green. Today the two happen to agree —
verified by manual column-for-column read-back across two migrations — but this is the first
migration-bearing Phase 2 packet and every later one inherits the same blind spot. Not
`p2.prisma-run-step`'s to fix: `prisma.config.ts` is outside its `allowed_paths`
(`platform/database/prisma/**`, `platform/database/src/**`), and wiring a gate step touches root
scripts. Collides with the still-open "ADR 0005 dedup table has no lane that can write it" entry
above — same root cause, no node currently has write access to both `prisma.config.ts` and a gate
script. Closes when a shadow database URL is configured (locally or in CI) and a migration-drift
check is added to `pnpm gates` or `pnpm gates:full`.

### `pnpm db:migrate -- --name <x>` hangs; `pnpm exec prisma migrate dev --name <x>` works

**Source:** Two independent Builder runs on `p2.prisma-run-step`, 2026-08-19 (both the original
schema commit and the `completionFieldOrigins` repair). **Trigger:** whichever packet next
touches the root `package.json` migration script, or a standalone fix whenever it starts
costing real time.

`pnpm db:migrate -- --name <migration-name>` hung both times it was tried on this packet;
`pnpm exec prisma migrate dev --name <migration-name>` (bypassing the package script) worked
immediately both times, same effect. Root cause not diagnosed — not blocking, since the
workaround is one substitution — but will bite every future migration-bearing packet the same
way until someone looks at how `db:migrate` forwards its args.

## Discovered during the .claude infrastructure audit (2026-08-19)

The audit report with `file:line` citations is `.artifacts/audits/2026-08-19-claude-infra-audit.md`.
Items 1–6 of its §7 ranked fix list were implemented on branch `harness-audit-fixes`
(commits `e52bb2e`–`77f42a1` plus the fixes-1/2/5 commit); everything below was deliberately
deferred. None of it is required by the Phase 2 Definition of Done.

### Verify that claimed artifact paths exist

**Source:** audit §7 item 7 (§3 item 8). **Trigger:** the next packet that touches
`scripts/lanes.ts` evidence checks, or a standalone harness fix.

`artifact` paths in evidence entries and the top-level `artifacts` array are never checked to
exist — "the output is at this path" is an unchecked claim, and `report-handoff` builds its
detail-in-artifact discipline on it. `checkEvidence` already has the handoff in hand; an
`existsSync` per cited path closes it. Deferred because it needs a decision about worktree-relative
vs repo-relative paths for lanes running in worktrees.

### In-repo, model-invocable charter skill for autopilot §0

**Source:** audit §7 item 9 (§4 item 2). **Trigger:** the next attempt to start autopilot
unattended, or on a fresh clone.

`autopilot` step 0 requires `grill-with-docs`, which is user-global and sets
`disable-model-invocation: true`, so autopilot cannot start unattended and a fresh clone has no
charter step at all. Move a minimal charter-capture skill into `.claude/skills/`.

### `frame-phase` stops unconditionally; should stop only on trigger 3

**Source:** audit §7 item 10 (§4 item 1, §5 item 9); `frame-phase:81-82`. **Trigger:** the next
phase framing (Phase 3 start).

The skill says "stop and confirm with the user" per phase, contradicting CLAUDE.md's "a phase
boundary is a validation gate, not an approval gate". Make it stop only when the decision
frontier is non-empty (escalation trigger 3), and wire it to `pnpm decide`, which no skill
currently calls.

### `pnpm oracle green <phase>` aggregating GREEN's four sources

**Source:** audit §7 item 11 (§3 item 9). **Trigger:** the next phase validation gate.

Three of GREEN's four sources are prose only (`autopilot:98-104`); gates alone are executable.
The oracle already has `path`/`absent` probe kinds — a command that aggregates gates, probes,
handoff verdicts and open findings into one GREEN/RED would make `validate-phase` mechanical.

### Structured finding metadata in `handoff.schema.json`

**Source:** audit §7 item 12 (§3 items 10, 11). **Trigger:** the next change to
`.claude/rules/handoff.schema.json`.

Reviewer's `this-node` tags and count, watchdog's per-hit confirmed/unconfirmed marker and
reflector's seven mandatory fields exist only in prose; `classification` is free text while a
4-value enum already exists at `log-event.schema.json:74-77`. Add `classification`, `nodeId`
and a finding-owner tag so the wave gate can read them mechanically.

### Script-written autopilot checkpoint and machine-readable mode flag

**Source:** audit §7 item 13 (§4 items 3, 4). **Trigger:** the next autopilot run.

Nothing writes `.claude/autopilot.local.md` but model discipline, and it is the sole authority
for recovery-attempt history. "Under autopilot" has no machine signal (`validate-phase:48`
branches on a mode no script can read). `pnpm autopilot checkpoint` plus a flag file closes both.

### Doc rot: retired-plan citations and contradictions

**Source:** audit §7 item 14 and the whole §6 list. **Trigger:** standalone mechanical sweep,
or whichever packet next edits each file.

**Partially closed 2026-08-20** by the harness-throughput pass: `update-backlog` (v2/§94
citations and the BACKLOG.md structure description), `run-quality-gates` (v2 §29/§31),
`dispatch-lanes` gates:full cadence, `review-diff` dispatch default, `validator.md`
"every executable work packet", and `format-changed.mjs` (deleted outright — pre-commit
formats staged files now). Still open from the §6 list: `validate-phase:45-46` mis-cite,
`report-handoff` per-role table, `validate-handoff.mjs` brace-regex, the three DONE
definitions, ADR 0004 vs `agent-activation.json`, and the activationConditions asymmetry.

The full §6 list, verbatim targets: `update-backlog:8,18,34` cites v2 and §94 (v3 is §27);
`run-quality-gates:8,29` cites v2 §29/§31; `update-backlog:28-33` misdescribes BACKLOG.md's
structure; `validate-phase:45-46` mis-cites where GREEN's four sources are defined;
`report-handoff`'s per-role table omits validator while `validator.md:52` points at it;
`dispatch-lanes:114-116` says gates:full once per batch but `.husky/pre-commit` runs it per
commit; `review-diff:3` says per-commit review while `agent-activation.json` and
`CONTEXT.md:131` say per-wave; `agent-activation.json:82` cites `pnpm lanes selftest` (alias is
`check:lanes`); the "disjoint by construction" comment is false and already logged at
`BACKLOG.md:1067-1104`; `format-changed.mjs:40` exempts `MVP_PLAN.md` but not `MVP_PLAN_V3.md`;
`validate-handoff.mjs` brace-regex is non-greedy and can truncate nested objects outside a
fence; three definitions of DONE (lane schema, phase GREEN, `log.finish()`) with only the first
machine-enforced; ADR 0004 vs `agent-activation.json` disagree by design with the machine output
known-wrong (`docs/decisions/0004:95`) — an `agentOverride` per node would encode it; diagnose/
architecture/retrospective have `activationConditions` but are never optional, while `review` is
optional in two classes with no condition.

### Agents cannot run their own mandated procedures

**Source:** audit §7 item 15 (§4 item 6). **Trigger:** the next edit to any `.claude/agents/*.md`.

Reviewer must dispatch two sub-agents (`review-diff:34-36`) with no Task tool; diagnostician is
told to reach for runner with no Task tool; no agent lists `Skill`; builder declares no `tools:`
at all and silently inherits everything. Decide per role and declare explicitly.

### Validator and reflector are unreachable through capability resolution

**Source:** audit §7 item 16 (§4 item 5); `oracle.ts` capability resolution takes the first
existing agent file. **Trigger:** the next change to `agent-activation.json` capabilities.

`execute` resolves to runner, `adversarial-test` to tester; `retrospective` appears in no class.
`validator.md:6` claims it "fires after every executable work packet" and is in fact dispatched
by hand. Either wire them into classes or record dormant-by-design in the file itself.

### Lane handoff return path that survives the gitignored `.artifacts/`

**Source:** audit §7 item 17 (§6); `.gitignore:15`, `dispatch-lanes:96`,
`autopilot.local.md:11-13` (already burned once). **Trigger:** the next parallel lane dispatch
that uses worktrees.

A lane worktree's handoff JSON never propagates to the main repo because `.artifacts/` is
gitignored. Add a copy step to `pnpm lanes integrate`, or a tracked handoff directory.

### Small autonomy mechanics: worktree cleanup rule, backlog linter, usage summary shape

**Source:** audit §7 item 18 (§5 items 5, 6). **Trigger:** opportunistic, next time each surface
is edited.

Three small items: (a) worktree cleanup decided by evidence (handoff DONE + branch merged +
clean `git status`) instead of a standing human question; (b) a linter that every BACKLOG entry
carries `**Source:**` and a trigger; (c) `token_or_usage_summary` as a structured object so
Reflector can aggregate it without parsing prose.

## Discovered during the harness-throughput pass (2026-08-20)

### ADR-0002's too-conservative Detection clause has fired — human review owed

**Source:** `pnpm decide detect` against live lane telemetry, first surfaced when the
harness-throughput pass made `pnpm check:decide` green (the ADR parse errors had been
masking it). **Trigger:** before the next time `lanePolicy` or the R1–R15 requirement set
is edited, or at the next phase gate, whichever is first.

R1 (at least two units) and R12 (benefit exceeds overhead) each blocked 2 batches that later
integrated without incident (`p5.negative-fixtures`, `p1.debt.secrets`). That is exactly the
signal ADR-0002's Detection section says would show the sequential default is too
conservative. Counterevidence before acting: both were single-unit batches, and "blocked
then succeeded sequentially" may be the system working, not over-blocking — the detect
heuristic cannot tell those apart. A human should read the ADR against the telemetry and
either loosen nothing, tune the REPEATEDLY threshold, or record the verdict in the ADR.

### Orphaned-Step events are silently re-attached instead of surfaced

**Source:** the original p2.ingest-endpoint Tester attack (2026-08-19, deferred by Builder as
out of the recovery's scope). **Trigger:** the packet that next touches
`platform/api/src/telemetry/**` merge behavior, or Phase 2's wave gate review.

A Step event whose `runId` matches no Run is silently attached anyway. `MVP_PLAN_V3.md` §12
says orphans must be surfaced, not silently mis-attributed — the current behavior files
telemetry under a run that may never exist, which poisons aggregation quietly. Fix wants a
deliberate orphan policy (store-and-flag, or per-event result naming the orphan state),
never a widened merge.

## Provided as Engineering Standards §13 — Future Backlog (2026-08-20)

Five future capabilities handed to the session as a standards section. The boundary rules
that go with them (FUT-1..FUT-5) are in `docs/ENGINEERING_STANDARDS.md` ## Future backlog
boundary, which points back here for the ideas. All five are **out of scope now**;
none may be prepared for with speculative abstractions. The section's own §13.6 entry format
and §13.7 Watchdog boundary are process rules, not backlog items — they already match this
file's entry shape and the `update-backlog` skill, and are not duplicated as entries.

Every one of these is an "instrument first, learn later" item, so each trigger below names a
run count. The counts are first-pass numbers chosen here, not given by the source section;
move them deliberately rather than letting them drift.

### Architecture Intelligence View (agent architecture heatmap)

**Source:** Engineering Standards §13.1, provided 2026-08-20 (Architect + Product/UI).
**Trigger:** after Phase 5b ships and >= 30 real runs with per-step telemetry are in the
store — earlier, every cell of the heatmap would be one sample.

Overlay the module/dependency graph with agent execution telemetry and engineering
violations: fan-out, circularity, co-change, token/context cost per module, repair-loop
frequency, failed gates, mutation survivors, failure hotspots. Goal is to find modules that
are expensive or unsafe for an agent to change. Deferred because the graph exists
(`dependency-cruiser`, `scripts/oracle/graph.json`) but the run telemetry to overlay does
not yet. Already ruled out: reading high token usage alone as bad architecture, and
presenting any correlation here as causation.

### Agentic Maintainability Score

**Source:** Engineering Standards §13.2, provided 2026-08-20 (Reflector + Analysis Engine).
**Trigger:** not before the §13.1 view exposes raw per-module evidence, and not before

> = 50 runs spanning at least two model/workflow versions.

A repository/module-level signal for how hard it is for an agent to change something safely.
Candidate inputs: Context Surface Ratio (files/modules read divided by files/modules
changed), repair iterations, repeated context reconstruction, gate failure rate, regression
rate, tokens and time per successful change. Deferred because a composite score invented
before the data is an arbitrary static formula that then looks authoritative. Already ruled
out: shipping the score before the raw evidence, and any formula that cannot separate task
complexity from architecture complexity or account for model/workflow version differences.

### Delayed decision outcome attribution

**Source:** Engineering Standards §13.3, provided 2026-08-20 (Decision Intelligence +
Reflector). **Trigger:** once `docs/decisions/` holds >= 10 ADRs whose affected scope is
machine-readable and >= 20 runs post-date the oldest of them.

Connect an engineering/architecture decision to outcomes observed in later runs — e.g. an
adapter boundary followed by lower context per task and fewer repair loops, or a shared
mutable store followed by more race failures and retries. Makes strategic decisions
measurable over time instead of only recorded. Any future record must retain decision ID,
timestamp/version, affected scope, rationale, expected outcome, observed metrics,
confidence/limitations, and known confounders. Already ruled out: claiming causal impact
from a simple before/after comparison. This is the engineering-side twin of the product's
counterfactual problem — LenGentic does not observe counterfactuals here either.

### Learned / adaptive engineering policies

**Source:** Engineering Standards §13.4, provided 2026-08-20 (Decision Intelligence +
Reflector). **Trigger:** only after attribution (§13.3) exists, and only for a policy class
with >= 20 observations of the same class.

Use accumulated run evidence to recommend different thresholds or validation policies —
complexity threshold, mutation-testing scope, gate selection, context-reset threshold,
fan-out warning, model-specific validation. Both directions are in scope: recommend stronger
hardening for a class where mutation testing keeps finding real gaps, and recommend
re-examining a costly gate with near-zero unique findings that other evidence already
catches. Already ruled out: autonomously weakening security guarantees, correctness
contracts, data-integrity invariants, or architecture boundaries — every learned policy
change goes through the existing approval and escalation rules. Related and live today:
ADR-0002's Detection clause, whose first firing is the open entry above.

### Context lifecycle optimization (CONTINUE / COMPACT / HANDOFF / RESET / SPAWN_FRESH)

**Source:** Engineering Standards §13.5, provided 2026-08-20 (Orchestrator + Reflector).
**Trigger:** after the dumbzone detector has emitted >= 40 decision points with the outcome
of each recorded, so a learned rule can be scored against the current heuristic.

Learn when an agent should continue, compact, hand off, reset, or spawn fresh, from context
size, task transition, repeated reads, repeated failed edits, repair-loop count,
contradictory decisions, tokens since the last successful checkpoint, and context
reconstruction cost. Goal is to minimize context degradation and needless fresh-agent
startup at the same time. The dumbzone detector and the `session-handoff` skill are today's
hand-written heuristic and are enough for now. Already ruled out: shipping a new heuristic
and calling it learned behavior without the runs to back it.

## Discovered upgrading the engineering standards layer (2026-08-20)

### Mutation testing (Stryker) — evaluated, not installed

**Source:** the standards upgrade, 2026-08-20. Evaluated against the tree rather than
adopted from the prompt that named it. **Trigger:** when `platform/analysis-engine` has

> = 40 tests, or when a false green survives a phase gate and the manual mutation check
> would have caught it. Either one, whichever comes first.

`TEST-6` — a test that cannot fail is not a test — is real and currently held by the manual
mutation check in the `test-at-seams` skill plus `pnpm check:integrity`'s
`false-green-assertion` BLOCK rule. Stryker would make it a measured score instead of a
practice. Deferred on cost, not on doubt: a full Stryker run re-executes the suite once per
surviving mutant, which at this suite size costs more wall-clock than the phase gate it
would sit inside, and the surface where a false green is fatal — the analyzers — is small
enough to check by hand today. Already ruled out: setting a mutation-score threshold before
a tool measures one, and running mutation testing on every change rather than risk-based.

### Cyclomatic complexity is unbounded in `scripts/**`

**Source:** measured during the standards upgrade — `complexity` at 10 reports 38 functions
across the harness, the worst two at 61 (`scripts/lanes.ts:955`, `:1338`), against 4 in
`platform/**` with a maximum of 14. **Trigger:** the next packet that substantially edits
`scripts/lanes.ts`, or a diagnosis whose root cause is a branch inside one of those two
functions.

`DESIGN-3` binds `platform/**` and `playground/**` at 15 and deliberately exempts the
harness, because a limit that fails the build on landing is a limit nobody keeps. The
functions are dispatch and gate logic — wide switches over well-typed unions, which is the
shape complexity metrics punish most and read worst. Splitting them is its own work with
its own regression risk and wants a reproduction, not a metric. Already ruled out: setting
the harness limit at 61 so it passes, which measures nothing.

### No unit test pins the API's client-safe error message

**Source:** verifying the `[MUST]` rows in `docs/ENGINEERING_STANDARDS.md` had real
enforcers — `ERR-4` (no stack trace, secret, or internal identifier in a response body) had
none that `pnpm test` runs. **Trigger:** the next packet touching
`platform/api/src/common/**`, or Phase 2's wave gate.

`clientSafeMessage` in `all-exceptions.filter.ts` is exercised only by
`test/health.integration.spec.ts`, which needs Docker and is not part of `pnpm test`. The
rule is therefore unenforced in the gate that actually runs on every commit. A unit test
over the filter's mapping — including the internal-error path, which is the one that leaks
— closes it and costs almost nothing. Already ruled out: moving the integration test into
`pnpm test`, which would make the default suite need a Docker daemon.

### `noUnusedLocals` is off, so dead exports are invisible

**Source:** the same enforcer sweep. **Trigger:** bundle it with the next `tsconfig.base.json`
change; not worth a packet of its own.

`@typescript-eslint/no-unused-vars` catches unused locals inside a module, but nothing
detects an exported symbol that no longer has a consumer — the hardening lane's
"is anything unreachable?" question has no tool behind it. `noUnusedLocals` /
`noUnusedParameters` are the cheap half; the export half needs `knip` or equivalent, which
is a dependency decision, not a config flag. Already ruled out: adding the dependency in a
standards pass, where it would arrive with no measured violation behind it.

## Discovered in the p2.ingest-endpoint human-directed repair (2026-08-20)

### `EVENT_LEVEL_ERROR_CODES` cannot detect the drift its own comment forbids

**Source:** the attempt-2 Tester driving the contract directly —
`.artifacts/evidence/2/tester-reverify-attempt-2/raw/wire-contract.txt`, and
`docs/decisions/0010` Consequences. **Trigger:** the next packet that owns
`platform/shared/schema/**`, or any review that finds a second undeclared code on the wire.

`platform/shared/schema/ingest.ts:30-36` says of `EVENT_LEVEL_ERROR_CODES`: "Derived from
`INGEST_ERROR_CODES` itself, so this list cannot drift from the codes it classifies." The
derivation is real, but `IngestEventResult.code` is `z.string()`, so a code in neither list
parses fine and reaches the wire unnoticed. Not hypothetical: a Builder invented
`PROCESSING_FAILED`, shipped it through the wire contract, and passed `pnpm gates` with it —
no mechanical check in the repo could see it. The Tester found it only by importing the
schema and asking.

The fix is to narrow `code` from `z.string()` to the union the constants already define, so
an undeclared code fails to parse. Deferred because it is a wire-contract change on a surface
`p2.ingest-endpoint` does not own, raised mid-repair on a lane already under repair for a
false green — precisely the shape `docs/decisions/0009` refused to widen for. Already ruled
out: admitting `PROCESSING_FAILED` to the list to make the drift legal (rejected by the human
by name, `docs/decisions/0010`), and leaving the comment standing while it is untrue.

Closes when `code` is a closed union and a test asserts an undeclared code fails
`IngestResponseSchema.parse`.

### Survive an unhandled rejection from the driver: the API process must not exit on a killed connection

**Source:** F-4 of the `p2.ingest-endpoint` human-directed repair Tester report,
`.artifacts/evidence/2/tester-human-repair/README.md:188` (raw:
`raw/killconn-C.txt`, `raw/api-crash-killA/B/C.log`). Deferred by human decision 2026-08-20
under `CLAUDE.md` trigger 3. **Trigger:** the packet that owns API bootstrap/lifecycle
(`platform/api/src/main.ts` and the Nest bootstrap surface), or any hardening pass on
process resilience.

Hold the advisory lock for an entity externally, POST for that entity so the request blocks
inside its interactive transaction, wait past Prisma's 5000 ms transaction timeout, then
`pg_terminate_backend` the API's blocked backend. The request returns `500` with
`resultsField=ABSENT` — and then the whole API process exits. Reproduction 3/3 whenever the
kill lands after 5000 ms. The rejection is `Error: Connection terminated unexpectedly`,
raised by Prisma's transaction-timeout timer attempting a `ROLLBACK` on the dead connection
(`@prisma/client@7.9.1` → `@prisma/adapter-pg@7.9.1` → `pg@8.23.0`); it is never attached to
the request promise chain, so Node exits on it.

Two things are wrong and only the first is ours. **(a)** No process-level
`unhandledRejection` guard exists, so any library rejection outside a request chain is fatal.
**(b)** The 500 should arguably be a 503 — but that is moot while the process is dead.

Deferred because the crash originates inside `@prisma/client`'s own timer and not in
`platform/api/src/telemetry/**`, which is the only surface `p2.ingest-endpoint` owns. Fixing
it there would mean widening the lane to API bootstrap on a packet that has already failed
twice, and the guard belongs to the process, not to one endpoint.

Note `docs/decisions/0010`'s four-case table is written as exhaustive over _responses_, and
this is a fifth condition that produces no response at all. That record was not amended: the
human ruled the case out of its frame rather than into it. Whoever closes this should decide
whether ADR 0010 gains a row or a neighbour record is written.

Closes when a `pg_terminate_backend` during an in-flight transaction leaves the API process
alive and serving, proven by a live-Postgres test that re-runs `raw/killconn2.mjs`'s recipe
and then asserts `GET /health` still answers.

---

## Discovered integrating p2.ingest-endpoint and p2.idempotency (2026-08-20)

### Move the structural-depth cap into `INGEST_LIMITS` with the other wire limits

**Source:** Coordinator review of `p2.ingest-endpoint` repair attempt 3 (`08874c9` on
`lane/p2.ingest-endpoint`, 2026-08-20). Raised by the Builder itself in its handoff
`follow_up_required`, and confirmed as correct placement by the Coordinator.
**Trigger:** the next packet that owns `platform/shared/schema/**` — the same trigger as the
`EVENT_LEVEL_ERROR_CODES` entry, and ideally the same commit.

The F-1/F-3/F-6 class fix introduced `MAX_STRUCTURAL_DEPTH = 64` and
`exceedsMaxStructuralDepth` in `platform/api/src/telemetry/wire-sanitize.ts`. An event whose
`payload` nests deeper is now an event-level `REJECTED` carrying `INVALID_PAYLOAD`. That is a
**wire-visible rejection threshold**, so by `CLAUDE.md` `## Types` — "`platform/shared/schema/**`
holds Zod schemas and is the **only** wire contract" — the constant belongs in
`INGEST_LIMITS` (`platform/shared/schema/limits.ts`), beside `maxEventPayloadBytes`, which
`docs/decisions/0006` put there for exactly this reason. Today an SDK author cannot discover
the limit without reading the API's source.

It was implemented in the API because `platform/shared/schema/**` is outside
`p2.ingest-endpoint`'s `allowed_paths`, and widening a lane that had already failed twice was
the worse trade. The behaviour is correct where it sits; only the constant's _home_ is wrong.

Already ruled out: **changing the value.** 64 stands — Coordinator decision 2026-08-20. No
plan section or ADR sets a depth, the value is reversible in one constant, and no legitimate
telemetry metadata nests 64 levels. The lowest observed overflow downstream was ~1500
(`structuredClone` inside `mergeEvent`) and the highest ~9000–10000
(`containsUnsafeUnicode`), both unstable across processes, so 64 is a deliberate wide margin
rather than a tuned threshold. Do not re-litigate the number while relocating it.

Note the move is a real behaviour risk to check, not a copy-paste: the API bounds
`event.payload` as a whole, not the `metadata` key alone. Preserve that, or state the
narrowing.

Closes when `MAX_STRUCTURAL_DEPTH` is exported from `INGEST_LIMITS`, `wire-sanitize.ts`
imports it rather than declaring it, and a test asserts the rejection still fires at the same
depth through the real HTTP boundary.

---

### `pnpm gates` lints before it builds `@lengentic/database`, so any Prisma schema change fails the first run

**Source:** Coordinator post-integration verification of `p2.idempotency`, 2026-08-20, on
`main` at the merge of `lane/p2.idempotency`.
**Trigger:** the next packet that owns `package.json` gate scripts, or Phase 7's `p7.ci-full`
— whichever comes first. Not urgent; it is a false red, never a false green.

`pnpm gates` is `lint && format:check && typecheck && test && build && check:boundaries &&
check:integrity`. `@lengentic/database`'s Prisma client and `dist/` are **gitignored build
output**, regenerated by that package's `build`/`typecheck` step — which runs _after_ `lint`.

So immediately after a schema change lands, `eslint` type-aware rules resolve `PrismaClient`
against a stale `dist/index.d.ts` that does not yet know the new model, and report the new
model access as `any`. Captured verbatim at
`.artifacts/evidence/2/p2.idempotency/gates-postmerge-main.txt`:

```text
C:\CODE\lengentic\platform\api\src\telemetry\telemetry.repository.ts
  217:9   error  Unsafe assignment of an error typed value       @typescript-eslint/no-unsafe-assignment
  221:40  error  Unsafe member access .eventId on an `any` value @typescript-eslint/no-unsafe-member-access
✖ 8 problems (8 errors, 0 warnings)
```

The code was correct — `type EntityClient = Pick<PrismaClient, 'run' | 'step' |
'ingestedEvent'>` at `telemetry.repository.ts:20`. `pnpm --filter @lengentic/database build`
then `pnpm gates` → **exit 0**, 366 tests
(`.artifacts/evidence/2/p2.idempotency/gates-postmerge-main-after-dbbuild.txt`).

Note `prisma generate` alone is **not** sufficient — it rewrites `src/generated/prisma`, but
the API imports the package's built `dist`, so the package's own `build` must run. That was
attempt 1 here and it stayed red
(`gates-postmerge-main-rerun.txt`), which is the part worth remembering.

**Why this is not cosmetic.** It made a Builder's honest `pnpm gates` exit 0 unreproducible
on `main`: the lane worktree had run `db:migrate` (which regenerates and rebuilds), so its
green was real _there_ and not portable. A future Builder hitting these 8 errors will read
them as a defect in its own code and start editing working source.

**Fix options, not yet decided:** make `build` (or a `db:generate && db:build` prestep) run
before `lint` in the `gates` chain; or give `@lengentic/database` a `prepare`/`postinstall`
build; or have `lint` depend on the package build in the task graph. Whichever is chosen must
keep `pnpm gates` working with the engineering harness deleted (`CLAUDE.md ## Commands`).

---

## Discovered in the p2.run-liveness repair (2026-08-21)

### Lane schema isolation is a no-op: `?schema=` is dropped, so every parallel lane writes to `public`

**Source:** `p2.run-liveness` Builder, 2026-08-21, hitting
`relation "public.IngestedEvent" does not exist` (P2021 / SQLSTATE 42P01) inside a worktree
whose `.env` said `?schema=lane_p2_run_liveness`. Confirmed by the Coordinator at
`platform/database/src/index.ts:23`.
**Trigger:** **before the next wave that dispatches two or more lanes touching Postgres.**
This is not a "someday" entry — it is a precondition for parallel dispatch, and Phases 4, 5b
and 6 all have DB-touching lanes that `pnpm lanes decide` will happily run in parallel.

`pnpm lanes worktrees <id...>` prints, for every lane:

```text
# R9 — isolated Postgres schema so this lane and any sibling lane never share
# a write surface on the same database instance:
… DATABASE_URL=postgresql://…/lengentic?schema=lane_<id>
```

The `schema` query parameter has **no runtime effect** under Prisma 7 + `@prisma/adapter-pg`.
`node-postgres` does not understand it, and the adapter is constructed without one:

```ts
// platform/database/src/index.ts:23
const adapter = new PrismaPg({ connectionString: config.connectionString });
```

`PrismaPg` takes the schema as a **second argument** (`new PrismaPg({ connectionString },
{ schema })`), not from the URL. So the generated client keeps resolving to `public`, and
every lane that believes it has a private schema is reading and writing the _shared_ one.

**Why this is worse than a broken feature.** `pnpm lanes decide` passes R9 ("no conflicting
migration, lockfile, global config or other shared write surface") partly on the strength of
this isolation. The mechanism that makes R9 true is inert, so R9's PASS is currently an
unverified claim for any batch with two DB lanes — a green that lies about _dispatch safety_
rather than about code. Two parallel lanes running `db:migrate` or an integration suite would
truncate each other's tables and each would read the interference as a flaky test.

Nothing has actually collided yet: every parallel wave so far has had at most one lane
touching Postgres. That is luck, not design.

**Workaround used, deliberately not committed:** the Builder sidestepped it with a throwaway
_database_ (`lane_p2_run_liveness_db`) rather than a schema, and touched no committed file.

**Shape decided 2026-08-21 — (b), a per-lane database.** Two candidates were on the table:
(a) thread `schema` through `createDatabaseClient` into `PrismaPg`'s second argument and keep
parsing it out of `DATABASE_URL`, so the printed instructions become true; or (b) drop the
schema pretence from `scripts/lanes.ts` and print a per-lane **database** instead, which is
what actually isolates under this adapter.

Decided by the Coordinator at the Phase 2 wave 2 gate rather than escalated, because a
preference is inferable from project rules — `CLAUDE.md` `## Plan discipline`: "Prefer the
simplest solution satisfying the current Definition of Done", and prefer the reversible option
under uncertainty. Three reasons, in order of weight:

1. **(b) is the only shape with a demonstrated working instance in this repository.** The
   `p2.run-liveness` Builder isolated itself with a throwaway database and it worked, on this
   Prisma version, against this adapter, on this machine. (a) rests on a reading of `PrismaPg`'s
   constructor signature and has never been run here.
2. **The failure mode that produced this entry was silent**, and (b) cannot be silently
   re-broken by an adapter upgrade: a missing database errors loudly, a dropped `schema`
   parameter does not.
3. **(b) is less code**, and it deletes a comment that currently claims something false rather
   than adding machinery to make the false claim true.

**What (a) buys that is now given up, stated so it is not re-litigated as an oversight:** one
Postgres database for the whole repo, and instructions matching the comments already written.
Reopen only on evidence that per-lane databases are too expensive to create — which is a
measurement nobody has taken, not a prediction.

**Still required, and not weakened by the decision:** a test that _fails_ when isolation
regresses. The entire cost of this entry is that nothing asserted the isolation worked, and
choosing the loud-failure shape reduces that risk without removing it. Migrations must run per
lane database in worktree setup — fold this into the same packet as the standing
`pnpm -r --filter '!@lengentic/dashboard' run build` fix, since both are "the worktree arrives
unusable" and both belong in one setup step.

Closes when two lanes can concurrently run the API integration suite against the same
Postgres instance without seeing each other's rows, proven by a test that goes red if the
isolation is removed.

## Discovered building the dashboard test harness (2026-08-21, Phase 2 wave 2)

### ~~The dashboard hand-declares `HealthReport`, a twin of the API's health contract~~ — resolved `1c99532` (segment 1 wave gate S-2)

**Source:** Noticed while adding `@lengentic/shared` to `platform/dashboard` at `eb5587f`, the
pre-dispatch plumbing for `p2.dashboard-runs`. **Trigger:** the next change to `/health`'s
response shape, or Phase 6 when the dashboard grows a second API surface — whichever is first.

`platform/dashboard/src/lib/api.ts:30-36` declares `CheckStatus` and `HealthReport` by hand.
The API's real contract for `/health` lives in `platform/api/src/health/**`. Nothing links the
two, so `checks: { database: 'up' | 'down' }` changing on the API side goes unnoticed on the
dashboard side until a status page renders `undefined` — and a status page that lies is worse
than no status page, which is the exact reasoning already written into that file's own comments.

This is the same defect class that `df9ee84` removed for the runs contract: a response shape
declared twice because the consumer could not import the producer. The fix has the same shape
too — the health contract moves to `platform/shared/read/`, reachable through
`@lengentic/shared/read`, and the dashboard imports it. That path and its subpath export now
exist, so the fix is a move plus two import lines, not new architecture.

**Not fixed at `eb5587f` on purpose.** No lane in Phase 2 wave 2 owns `/health`:
`p2.dashboard-runs` has `platform/dashboard/src/**` and its deliverable is the runs explorer.
Folding an unrelated contract move into a plumbing commit is the phase expansion `CLAUDE.md`
forbids, and it would put an unreviewed change under a lane's feet mid-wave.

Closes when `HealthReport` has exactly one declaration in the repository, with a test that
fails if the API's health response and the dashboard's type disagree — not merely a shared
type, because a shared type both sides import is still unverified against the actual JSON.

## Discovered at the Phase 2 wave 2 gate (2026-08-21)

### The Run detail page's JSX is unproven — placement never reaches a rendered assertion

**Source:** `p2.dashboard-runs` carried this forward in `.artifacts/backlog/dashboard-runs-pending.md`;
the wave 2 gate's S2 fix made it sharper rather than closing it. **Trigger:** the next change to
`platform/dashboard/src/app/runs/[id]/page.tsx`, or Phase 6 when scenario runs must be shown to
render their anomalies — whichever is first.

`buildStepTree`, `countPlacement` and now `describeStepAnomalies` are all pure, all mutation-checked,
all proven in the node environment. What no test touches is the JSX between them and a reader:
whether `placement: 'orphaned'` actually produces the visible "orphaned · parent X not in this run"
markup, whether `PlacementMark` is reached at all, whether the header renders the string
`describeStepAnomalies` returns. The S2 fix deliberately pulled the header sentence OUT of the
component so it could be proven without a DOM — which closes the sentence and leaves the wiring
exactly as unproven as before.

The blocker is unchanged: a component test needs `// @vitest-environment jsdom` and jsdom is not an
installed devDependency, so it is a `platform/dashboard/package.json` write. No Phase 2 lane owns
that file.

Closes when a test renders the Run detail page with a tree containing a root, a nested step, an
orphan and a cycle, and asserts all four are visible and labelled — and fails when a `case` is
removed from `PlacementMark`.

### Neither `Run.metadata` nor `Step.metadata` reaches the screen

**Source:** `p2.dashboard-runs`, carried forward. **Trigger:** Phase 4, when metadata stops being
an empty object in practice — §13's payload-safety work is what starts putting real content there.

Both fields are in the read contract and neither page renders them. Not a defect today: nothing
writes anything worth showing. It becomes one the moment a caller uses metadata to carry the
context a human needs to interpret a run, and finds the Dashboard silently dropping it.

Closes when both are rendered, or when a decision records that metadata is deliberately not a
Dashboard surface and says where a caller is expected to read it instead.

## Discovered at the Phase 2 wave 3 gate (2026-08-21)

### `check:integrity`'s `arbitrary-sleep` rule only matches a literal digit, so a computed sleep passes

**Source:** the wave 3 gate on `p2.stale-on-kill`. **Trigger:** the next time a BLOCK-severity
rule in `scripts/check-integrity.ts` is edited, or the first `check:integrity` finding that a
human disputes — whichever is first.

`scripts/check-integrity.ts:81` tests `\bsleep\s*\(\s*\d`. `kill-mid-run.integration.spec.ts`
shipped three waits; the scanner flagged the helper definition and the poll interval, and did
**not** flag `await sleep(STALE_TEST_MS + 300)` — the one wait that was a genuine TEST-1
violation, because the argument starts with an identifier rather than a digit. The two hits it
did report were the pacing of loops that already terminated on an observable condition.

So the rule is inverted in practice on both sides: it blocks the benign shape and passes the
harmful one. That is the "green that lies" class `CLAUDE.md` names, sitting inside the checker
whose whole job is catching it. A `sleep(TIMEOUT)`, `sleep(ms)`, `delay(WAIT_MS)` or
`await new Promise(r => setTimeout(r, DURATION))` anywhere in the repo is currently invisible.

Deliberately not fixed at this gate: widening the regex is a change to a mechanical gate that
will surface hits across every existing test file at once, and no Phase 2 node owns that blast
radius. It is a packet, not a drive-by.

Closes when the rule distinguishes a _duration wait_ (blocking, whatever the argument
expression) from a _poll interval inside a condition-terminated loop_ (allowed), and
`scripts/check-integrity.spec.ts` — or whatever proves the rules — pins both directions with a
fixture that fails when either half is removed.

## Discovered building the Playground scaffold (2026-08-21, Phase 3 wave 1)

### ~~Every cross-package workspace import is invisible to `pnpm check:boundaries`~~ — resolved `1c99532` (segment 1 wave gate S-1)

**Source:** `p3.scaffold`, proved in `.artifacts/evidence/3/scaffold-boundary-proof.md`.
**Trigger:** before the Phase 3 gate, or the first time a boundary rule between two workspace
packages is relied on as the only evidence for a Definition-of-Done line — whichever is first.

`playground/index.ts` imports `@lengentic/telemetry-sdk`. dependency-cruiser's JSON reporter
reports `playground/index.ts -> []`: the specifier resolves through the package `exports` map
to `platform/telemetry-sdk/dist/index.js`, and `.dependency-cruiser.cjs` excludes `dist` from
the graph, so the edge is dropped before any rule sees it. The same is true of
`platform/api -> @lengentic/shared` and of every other `workspace:*` edge in the repository —
the cruise reports 317 dependencies and not one of them crosses a package.

What the config does still catch is a **relative deep import**
(`../platform/telemetry-sdk/src/transport`), which is the shape a violation would realistically
take from inside `playground/**`, and the proof above shows it discriminating: deep import
`exit=1`, the same path shape at `src/index` `exit=0`. So the rules are not decorative. But
`playground-not-to-api`, `playground-not-to-other-platform-packages` and
`sdk-depends-on-shared-only` are today enforced against only one of the two import shapes, and
a bare `import { PrismaClient } from '@lengentic/database'` inside `playground/` would cruise
clean.

Deliberately not fixed here: the repair is either resolving `exports` to source instead of
`dist` (an `enhancedResolveOptions` change felt by every package) or narrowing the `dist`
exclusion (which pulls generated JS into the graph and slows every cruise). Both are changes to
a shared mechanical gate whose blast radius is the whole tree, and no Phase 3 node owns that.
`p3.scaffold` owns three files under `playground/`.

Closes when a bare-specifier import from `playground/` into a forbidden platform package fails
`pnpm check:boundaries`, pinned by a fixture that goes green again when the rule is removed.

## Discovered in the first live supervised run (2026-08-21)

### ~~`flow next` skips an UNRECORDED gate when any later phase already has landed work~~ — FIXED 2026-08-21

**Source:** the first `pnpm autopilot` run against the live derived state, immediately after
`docs/decisions/0013`. Captured in `.artifacts/evidence/autopilot/live-dogfood.md`.
**Trigger:** BLOCKING — before the next supervised run, and before Phase 2 is claimed complete.
This is not a deferred improvement; it is a hole in the progression invariant and it is filed
here only because closing it changes approved control-plane behaviour that has its own passing
scenario (`pnpm check:flow` #8).

Phase 2 stood at 11/11 with **neither** the wave-3 gate nor the phase gate recorded. The
supervisor's reconcile worker cleared the stale `step: recovering`, and the very next
`pnpm flow next` returned `ADVANCE_PHASE 2 -> 3`. It did not return `WAVE_GATE`. It did not
return `PHASE_GATE`. Two gates that had never run were stepped over, and the supervisor —
correctly, because it never dispatches by judgement — advanced.

The mechanism is `scripts/flow.ts` `transition()`:

```
const outstanding = nodes(s).filter((n) => n.state !== 'DONE');
const phaseGated  = records.some((r) => r.gate === 'phase' && r.segment === s.id);
if (outstanding.length > 0 || (!phaseGated && !laterWorkStarted(i))) { current = s; break; }
```

`laterWorkStarted(i)` is true when ANY node in ANY later segment is not `TODO`. Under the
amended execution order `0 -> 1 -> 5a -> 2 -> 3 -> 4 -> 5b -> 6 -> 7`, phases 4, 5 and 7 already
carry landed nodes (`oracle status`: 1/6, 4/8, 1/5). So for segment 2 the guard is permanently
true, segment 2 is treated as "historically closed", and its ungated state can never be
selected again.

The comment above it states the intent: "A finished segment with later work already landed is
historically closed; re-gating it would reopen a completed phase." That intent is right for a
segment that WAS gated. It is wrong for one that never was, and the code does not distinguish
the two — `phaseGated` is computed and then discarded whenever `laterWorkStarted` is true.

Why this is not a drive-by fix: `pnpm check:flow` scenario 8 ("a completed segment with later
work already landed is historically closed") asserts today's behaviour deliberately. Changing
it is a change to approved control-plane semantics, and two project rules genuinely conflict —
never reopen a completed phase, versus never step over an unrecorded gate. That is `CLAUDE.md`
trigger 6, and it is the human's call, not a repair.

The shape of the fix, for whoever takes the packet: `laterWorkStarted` should suppress
re-selection only for a segment that carries a **recorded phase gate**. An ungated segment with
outstanding gate records stays selectable however much later work has landed — the amended
execution order guarantees later phases will have landed work, so under v3 this guard as
written disables the phase gate for every segment except the last.

Note what did NOT save this. `scripts/autopilot/progression.ts` refuses to record a gate whose
sources disagree — but it is only reached when a gate action is returned. A gate that is never
asked for is never held. The invariant sits one layer above the hole.

**Resolved in the Coordinator session of 2026-08-21.** Evidence:
`.artifacts/evidence/harness/flow-segment-selection-gate-skip.md`. `pnpm check:flow` scenarios 13
and 14, written red first, mutation-probed; 14/14.

**The trigger-6 call above does not hold, and that is why this was fixed rather than asked.**
The claimed conflict is "never reopen a completed phase" versus "never step over an unrecorded
gate". The first is not a project rule — it is a comment in `flow.ts` stating an implementation
intent. `CLAUDE.md` does carry a rule about what completion means: GREEN is four sources that
must agree, and a gate record is the pointer to that proof. A segment whose gate never ran was
therefore never _completed_, so choosing "never step over an unrecorded gate" invalidates
nothing. The entry's own next sentence concedes the point: "That intent is right for a segment
that WAS gated. It is wrong for one that never was."

Scenario 8 was kept, not overruled. The discriminator is membership of the record regime — a
segment holding **zero** gate records predates `pnpm flow record` and stays closed by history
(phases 0, 1 and 5a); a segment holding any record owes the rest. Scenario 8's fixture has no
records, so it passes unchanged, and the fix is one commit to revert.

### `p4.*` and `p7.*` probe DONE while Phase 3 is entirely TODO

**Source:** third candidate in the segment-selection diagnosis above; not addressed by that fix.

Under the amended order `0 -> 1 -> 5a -> 2 -> 3 -> 4 -> 5b -> 6 -> 7`, `pnpm oracle status`
reports Phase 4 at 1/6 and Phase 7 at 1/5 with Phase 3 at 1/7. Those landed states are what made
`laterWorkStarted` true for segment 2 in the first place. `pnpm check:probes` already WARNs on
all five Phase 7 nodes.

If those probes are satisfiable by another node's deliverable, this is the oracle-must-not-lie
hazard that already ate both wave-3 analyzer packets
(`.artifacts/evidence/5a/oracle-lint-proof.md`), the segment-selection bug was downstream of it,
and the same false DONE states will mislead somewhere else. If they are genuinely done work that
landed early, the states are honest and only the WARN needs retiring.

**Trigger:** before the Phase 4 gate, or the next time `check:probes` WARNs are triaged —
whichever comes first. Not before the Phase 2 and Phase 3 gates, which do not depend on it.

## Discovered at the Phase 2 wave 3 gate, Validator pass (2026-08-21)

### `kill-mid-run` proves "eventually STALE" but not the comparison's direction, so two sibling tests are the only net

**Source:** Validator NM1 at the `p2.stale-on-kill` wave gate,
`.artifacts/evidence/2/wave3-gate-validator/README.md` and `NM1-inverted-comparison.log`.
Independently re-run by the Coordinator before the record was written.

Invert the comparison in `platform/api/src/runs/stale.ts:40` — `idleMs > staleThresholdMs`
becomes `idleMs < staleThresholdMs` — leaving the `storedStatus !== 'RUNNING'` guard untouched.
`platform/api/test/stale-on-kill/kill-mid-run.integration.spec.ts` **survives it, 3/3 runs, both
tests green**. A fresh RUNNING run's `idleMs` starts near zero, so the mutated derivation reports
STALE on the first poll and the positive test's "eventually STALE" wait passes vacuously; the
negative test never notices because the guard is what it exercises.

**This is not a defect in the node, and the wave gate is GREEN on it.** The node's contract is
the path — a real spawned process, a real `SIGKILL`, STALE read back over live HTTP — and that
path is what it proves. Boundary and arithmetic exactness is `stale.spec.ts`'s job, the file
says so in its own comment, and the division holds: under the same mutation `stale.spec.ts`
fails 5 of 8 assertions (Coordinator re-run: `pnpm --filter @lengentic/api test stale.spec`,
`Tests 5 failed | 3 passed (8)`, sha1 `9ff0ee0c…` restored, `git status` clean).

So the whole suite catches an inverted comparison; only this file does not. The exposure is
that the net is exactly two tests wide — `stale.spec.ts` and
`run-lifecycle.integration.spec.ts:594` — and neither is obviously load-bearing when read from
`kill-mid-run.integration.spec.ts`. A future refactor that deletes or weakens either one removes
the only thing catching an inverted-comparison regression at this seam, and the integration test
that looks like it covers STALE will stay green.

**Cheapest fix, if taken:** the positive test asserts the run is NOT STALE before the kill, then
STALE after. One extra assertion, and NM1 stops surviving.

**Trigger:** any change to `stale.ts`, `stale.spec.ts` or the stale threshold wiring — or the
Phase 5 analyzer work, which is the next thing that reads run liveness. Not before the Phase 2
phase gate; it blocks nothing there.

**Validator's own declared unknowns, carried forward rather than treated as verified:** NM1 was
not re-executed against `run-lifecycle.integration.spec.ts:594` directly (that catch is reasoned
from reading, not run), and no mutation was attempted against `stale-threshold.provider.ts` or
`runs.service.ts`'s single-clock-read invariant.

## Discovered at the Phase 2 phase gate, repair 1 (2026-08-23)

### `DATABASE_URL`'s `?schema=` is honoured by the Prisma CLI and ignored by the runtime client

**Source:** Phase 2 phase gate, handed to the repair lane as an unfiled item and explicitly
placed out of the repair's scope. Directly adjacent to the existing entry "Lane schema
isolation is a no-op: `?schema=` is dropped, so every parallel lane writes to `public`"
(`BACKLOG.md`, "Discovered in the p2.run-liveness repair (2026-08-21)") — read that one first;
this is the half it states as a consequence rather than as the defect.

One environment variable, two consumers, two different answers:

- `prisma migrate deploy` / `prisma migrate dev` parse `?schema=` out of `DATABASE_URL` and
  create and migrate **that** schema.
- The runtime client does not. `platform/database/src/index.ts:23` builds
  `new PrismaPg({ connectionString })`; `node-postgres` has no `schema` connection parameter,
  and `PrismaPg` takes the schema as a separate second argument. The client resolves to
  `public` whatever the URL says.

So a `DATABASE_URL` carrying `?schema=X` migrates `X` and then reads and writes `public` — the
tables exist, in the wrong place, and the first symptom is `relation "public.IngestedEvent"
does not exist` (P2021 / 42P01) rather than anything naming the schema. Every checked-in URL
in the tree carries `?schema=public` (`.env.example:12`, `.github/workflows/ci.yml:15`,
`docker-compose.yml:37`, `docker/api.Dockerfile:44`, `README.md:79`), which is why nothing has
diverged in practice: the parameter agrees with the value it is being ignored in favour of.

**Deferred because** it is not a Phase 2 DoD line and the repair lane's scope boundary named it
out. **Worth doing when** anything sets `?schema=` to something other than `public` — parallel
lane isolation (the entry above, already trigger-tagged "before the next wave that dispatches
two or more lanes touching Postgres"), a multi-tenant deployment, or a per-suite integration
schema. **Already ruled out:** removing `?schema=` from the URLs to make the two agree by
subtraction — the CLI needs it, and dropping it would silently move migrations rather than fix
the divergence. The fix is to pass the schema to `PrismaPg` as its second argument, parsed from
the same URL, so the two consumers read one value.

### The SDK's counters lose events at shutdown-timeout: `recorded=10 delivered=0 droppedUndeliverable=0`

**Source:** Phase 2 phase-gate Tester, "Running the script with the API down does not crash the
script, harsher than the test" (`.artifacts/evidence/2/phase-gate/tester/README.md:85-102`,
raw at `raw/hung-api-stdout.txt`). Recorded there as "observation only, not a defect". Handed
to the repair lane as an unfiled item and placed out of its scope.

The Tester re-ran the API-down case against a **black-hole** port — TCP accepted, never
answered — instead of the closed port `platform/telemetry-sdk/test/process-exit.spec.ts:81`
uses. That is a different code path (`requestTimeoutMs` / `AbortSignal`, not ECONNREFUSED).
The host behaved correctly: `HOST_EXIT=0`, 6s elapsed, 0 bytes of stderr, no hang, no crash.

The counters did not:

    HOST-OK ... recorded=10 delivered=0 undeliverable=0

At shutdown-timeout the ten events are accounted for in `queued` alone. A consumer reading only
`delivered` and `droppedUndeliverable` — the two counters that read as "what happened to my
events" — sees ten events vanish with no bucket claiming them. Contrast the reachable-but-
erroring case (503 on every attempt), where the same host reports
`recorded=10 delivered=0 undeliverable=10` and the arithmetic closes.

**Deferred because** no Phase 2 DoD line covers SDK counter completeness, and the shipped
behaviour under test — "does not crash the script" — is met. **Worth doing when** anything
starts _asserting_ on these counters as an accounting identity: the natural invariant is
`recorded == delivered + droppedUndeliverable + queued`, and Phase 6's mock scenarios plus any
future SDK observability surface would want it to hold at shutdown as well as in flight. Note
that `stale-on-kill/fixtures/abandoned-run.ts:51` already gates on `stats().delivered`, so the
counters are load-bearing in at least one test today. **Not yet decided:** whether the fix is a
`droppedOnShutdown` bucket of its own or folding the timed-out batch into
`droppedUndeliverable` — they say different things to a reader and the choice is a small
contract decision, not an implementation detail.

---

## Discovered at the Phase 2 phase gate, repair 2 (2026-08-23)

### `fetchRunDetail` reads every non-2xx as "no such run", so an API outage renders Next's not-found page

**Source:** Phase 2 phase-gate Tester, attempt 2, finding SR-1
(`.artifacts/evidence/2/phase-gate-2/tester/README.md` §8, raw at `raw/SR1-404-oracle.txt`).
Confirmed by mutation, not by reading. Handed to repair 2 and explicitly placed out of its
scope — repair 2 owns the two blocking green-that-lies findings and nothing else.

`platform/dashboard/src/lib/runs-api.ts:81-86` distinguishes 404 from every other non-2xx: a
404 becomes `{ kind: 'not-found' }`, which `runs/[id]/page.tsx:23` turns into `notFound()`, and
anything else becomes an HTTP-error failure card. Collapsing that — treating every non-2xx as
`not-found` — leaves the dashboard suite at **31/31 EXIT=0**, because the only assertion on the
branch is `rejects.toThrow()` at `runs-pages.spec.ts:366-374`, and `notFound()` and any other
throw are the same event to it. There is no detail-page non-2xx test at all.

Consequence if it ever regresses: a 503 from a degraded API renders "this run does not exist"
— ERR-3's four error classes collapsed at the boundary, and the reader sent to look for a
missing run instead of a sick service. Severity is low today (the code is correct; only the
alarm is missing) and it is independent of the two findings repair 2 closed.

**Worth doing when** anything else touches `runs-api.ts`'s failure classification, or at the
next hardening pass over the Dashboard. **The fix is a test, not a change:** a detail-page case
stubbing 503 that asserts the failure card and `HTTP 503` (the list page already has exactly
this test), plus tightening `rejects.toThrow()` to name what `notFound()` actually throws so
the 404 case and the outage case cannot satisfy one another. **Already ruled out:** asserting
only that the two branches differ — that passes on any two distinct throws and is the same
shape of oracle that let this through.

---

## Discovered at the Phase 2 phase gate, round 3 — scoped Reviewer over `2ebf0d8..ecb54df` (2026-08-24)

### Create the `killAndWait` spawn-failure entry that two repairs both reported as already filed

**Source:** Phase 2 phase-gate Reviewer, round 3, finding S1
(`.artifacts/evidence/2/phase-gate-3/reviewer/review-diff.md`). Owner `p2.stale-on-kill`.
Non-blocking.

**This entry exists because the finding did not.** `.artifacts/evidence/2/phase-gate-2/repair-2/README.md:128`
asserts "Reviewer S-2, Sc-2, Sc-4 — BACKLOG, untouched." For S-2 that was false:

    $ grep -n "killAndWait\|liveHosts\|S-2\|spawn-failure" BACKLOG.md
    (exit 1)
    $ grep -n "killAndWait\|liveHosts\|S-2" .artifacts/backlog/pending.md
    (exit 1)

The finding was carried in prose across two repairs and never written down, while being cited
twice as filed. `review-diff` §5 names this exact failure mode. Recording that here because the
process defect is the more expensive half: a finding believed filed is never re-derived.

**The technical substance, now at two sites.** `platform/api/test/nested-steps/nested-steps.integration.spec.ts:384-398`
inlines the logic of `killAndWait` (`platform/api/test/stale-on-kill/kill-mid-run.integration.spec.ts:164-172`)
without naming it:

```ts
if (child.exitCode !== null || child.signalCode !== null) return Promise.resolve();
return new Promise<void>((resolve) => {
  child.once('close', () => resolve());
  child.kill('SIGKILL');
});
```

On a spawn failure the child emits `error` then `close` while `exitCode` and `signalCode` both
stay `null`. A reaper running after that `close` attaches a `once('close')` listener to a process
that will never emit again, and the hook hangs to `hookTimeout: 180_000`.

**Deferred because** it is reachable only if `spawn(process.execPath, ...)` itself fails, and no
Phase 2 DoD line covers fixture-host teardown. It was never reproduced — the reasoning is from
Node's `error`/`close` semantics, read against both files. **Worth doing when** the next test file
spawns a fixture host, or anything changes `killAndWait`. **Prefer** extracting one shared helper
over a third copy; the maintainability half of the finding is that the second copy carries no
reference back to the first, so a fix at the named site silently misses it. **Already ruled out:**
fixing only `kill-mid-run.integration.spec.ts` — that is what leaves the second site behind.

**Trigger:** the next test file that spawns a fixture host, or any change to `killAndWait`.

### `summaryCard()` couples to the summary card being first — file the trigger, do not loosen the oracle

**Source:** Phase 2 phase-gate Reviewer, round 3, finding S3, reviewing a coupling the Builder
flagged itself. Owner `p4.run-explorer` / `p4.run-summary`. Non-blocking.

`platform/dashboard/src/app/runs/runs-pages.spec.ts`'s `summaryCard()` selects the **first**
`<section class="card">` on `/runs/[id]`. Inserting a card above `RunSummaryCard` fails loudly.

**The trade is correct as made and the Reviewer would not change it.** The alternative — a
`data-testid` or stable class — means editing `runs/[id]/page.tsx` to suit a test, in a commit
that correctly declared itself coverage-only and touched no product markup. The coupling also
diagnoses itself rather than merely failing: mutation D2c's real output was
`expected { title: '4 steps', rows: [] } to strictly equal { title: 'checkout-agent', …(1) }` —
the intruding card names itself by its own title in the first field of the diff.

**The residual risk is not the failure, it is the repair.** The natural response to that red is
to loosen the oracle rather than add a hook, and a looser selector — any card containing a "Run
id" row — reintroduces the exact defect this repair closed: an unscoped claim about the whole
document. That is what this entry exists to say.

**Worth doing when** a node adds a card above `RunSummaryCard`: add a stable hook to the page at
that moment, and keep the oracle scoped. **Already ruled out:** widening the selector.

**Trigger:** any node adding a `<section class="card">` above `RunSummaryCard` on `/runs/[id]` —
`p4.run-explorer` and `p4.run-summary` are the named candidates.

### The SDK counter entry's own stated condition is now met at a second site

**Source:** Phase 2 phase-gate Reviewer, round 3, finding S2. Owner `p2.sdk-core`. Non-blocking.
Amends "The SDK's counters lose events at shutdown-timeout" (flushed above, this same section
group).

That entry says it is worth doing "when anything starts _asserting_ on these counters as an
accounting identity" and names `stale-on-kill/fixtures/abandoned-run.ts:51` as the first such
site. `nested-steps.integration.spec.ts:426-428` is now the second — it asserts `recorded` is 10,
`delivered` is 10 and `undeliverable` is 0. The condition is met; the entry is no longer waiting
on a hypothetical.

**Not a green that lies.** The Reviewer checked the direction of the risk: at shutdown-timeout
the counters report `delivered=0`, so the new test goes **red**, not falsely green, and the
parent-chain `toStrictEqual` catches missing steps regardless. Against a live local API with
`requestTimeoutMs: 2_000` the path is not expected at all. This is a flake-surface note.

**Trigger:** unchanged from the parent entry, but now firing on two call sites rather than one.

### Two assertions in `nested-steps.integration.spec.ts` are unreachable under NEST-1, so their ability to fail is unproven

**Source:** Phase 2 phase-gate Tester, round 3, declared unknowns
(`.artifacts/evidence/2/phase-gate-3/tester/README.md`). Owner `p2.runs-api`. Non-blocking.

NEST-1 reddens `nested-steps.integration.spec.ts` at the HTTP parent-chain assertion (`:328`).
Vitest aborts the test there, so two later assertions in the same test **never execute** under
that mutation and are therefore mutation-unverified:

- the Postgres read-back at `~:344`, the spec's advertised **second interface** (response and
  stored row must agree);
- the name-to-status paired negative at `~:353`.

They are not known-broken — they are unattested. The spec's headline claim is that it checks the
chain twice, through two interfaces; only the first is proven capable of failing.

**Deferred because** the alarm the repair owed is proven, and the DoD clause ("create nested
Steps") is discharged by the assertion that does fire. **Worth doing when** anything changes the
persistence edge for Steps, or the next time this file is touched. **The mutation that would
prove it** must diverge storage from the response — mutating the read path alone cannot, since
both assertions read the same chain. **Already ruled out:** reordering so the Postgres assertion
runs first — that just moves the unproven half, it does not prove either.

**Trigger:** any change to Step persistence or to `nested-steps.integration.spec.ts`.

### `platform/telemetry-sdk/dist/` is gitignored, so `git status` cannot police a mutated build artifact

**Source:** Phase 2 phase-gate Tester, round 3, residual risk 2. Owner `p2.sdk-core`.
Non-blocking, but it is a **method** hazard for every future mutation pass.

The spawned fixture host imports the SDK by package name through its `exports` map, which
resolves to `dist/`, **not** `src/`. So a source mutation only reaches the host after a rebuild —
and `dist/` is gitignored (`.gitignore:2`). Two consequences, in opposite directions:

1. A mutation pass that forgets to rebuild gets a **false GREEN** — the RED it expected never
   appears because the host is still running the pristine artifact. The round-3 Tester guarded
   against exactly this by confirming `dist/handles.js:35` carried the mutation before trusting
   NEST-1's red.
2. A mutation pass that rebuilds but restores only `src/` leaves a **mutated artifact on disk**
   that `git status --porcelain` reports as a clean tree. The next suite to run picks it up.

The round-3 pass hash-verified the rebuilt artifact back to `e3056557a57ec0d964fea246f2cc5c7315a4f6d6`.
That was discipline, not a mechanism.

**Deferred because** no DoD line covers mutation-harness hygiene and the one pass that hit it
handled it correctly. **Worth doing when** any future mutation pass targets the SDK — the cheap
form is a documented pre/post `sha1sum` step in the mutation procedure; the stronger form is
having the harness rebuild-and-verify rather than asking the agent to remember. **Already ruled
out:** un-ignoring `dist/` — it is a build artifact and checking it in trades this hazard for a
worse one.

**Trigger:** the next mutation pass against `platform/telemetry-sdk`, or any change to how the
fixture hosts resolve the SDK.

## Discovered at the Phase 3 wave-2 gate — Reviewer over `0da0e9f..894a56e` (2026-08-24, filed at re-gate 2026-08-25)

### Compose the two seed domains when the workflow is wired

**Source:** wave-2 Reviewer S10 (`.artifacts/evidence/3/wave2-gate/reviewer/review-diff.md:291`).
Non-blocking; not a defect in either lane's code today.

The PRNG duplication in `playground/providers/prng.ts` is justified (the SDK exports no raw
PRNG, and a deep import is forbidden), and `determinism/seed.ts` correctly refuses to re-derive
`SeededClock`. What is missing is anything relating `MockProvider.seed` to
`createSeededComponents(seed)` — one scenario seed currently yields two independent determinism
domains and nothing composes them. Whoever wires the five-step workflow has to pick the seam.

**Trigger:** `p3.mock-agent`.

### One test-file convention, and `AwarenessContext` renamed to the shape `CONTEXT.md` owns

**Source:** wave-2 Reviewer S9 (`review-diff.md:285`) and V1 (`review-diff.md:322`). Both LOW,
both deferred from repair 1 on scope.

S9: `playground/strategy/evaluator.test.ts` is co-located `.test.ts`; the other two lanes use
`<dir>/test/*.spec.ts`, as does the rest of the repo. The integrator's `playground` test script
globs both, which works but freezes the split. Pick `test/*.spec.ts`, move the one file.

V1: `playground/strategy/types.ts:66` uses `AwarenessContext` for the input-only subset while
`CONTEXT.md:68` defines the term as the stored shape including `evaluation`. The divergence is
documented in the doc comment, but the word is overloaded at the exact seam where
`p3.mock-agent` must build the stored shape from the input shape. Rename to
`AwarenessContextInput` and leave `AwarenessContext` to the term `CONTEXT.md` owns.

**Trigger:** `p3.mock-agent` touching the evaluator seam, or any next edit to
`playground/strategy/**`.

### Two residual LOW notes: a stale doc claim and one lenient parse branch

**Source:** wave-2 Reviewer S8 (`review-diff.md:279`) and S11 (`review-diff.md:306`). Both LOW,
unfixed by repair 1 (`04cc5db`), neither blocking.

S8: `playground/determinism/index.ts:2-4` claims `MockProvider` imports from here; after the
R5 composition-root fix it routes through `playground/index.ts` instead. Correct the tense or
the claim when the file is next touched.

S11: `playground/strategy/evaluator.ts:223` still silently coerces a malformed `risk.reasons`
to `[]` — the parser's only lenient branch (the `Object.create` half of S11 was fixed by R2's
own-property checks). Not reachable from `JSON.parse` output; a note, not a demand.

**Trigger:** next edit to either file.

## Discovered at the Phase 3 wave-3 gate — Reviewer over `6e97944..HEAD`, p3.mock-agent (2026-08-25)

Source for all five: `.artifacts/evidence/3/wave3-gate/reviewer/review-diff.md`. Gate PASSED,
0 blocking; these are the non-blocking residue, filed with their triggers.

### Reserve the phase names against task names in `MockAgent`

S1 (MEDIUM). Task names and phase names share one namespace: a task named `plan` produces two
provider calls with identical detail, and `alwaysFailSteps:['plan']` aimed at the task fails the
Plan phase instead (run reports FAILED with `tasks: []`). Uniqueness is validated between tasks
but not against `plan`/`execute`/`validate`/`execution_strategy`.
**Trigger:** next edit to `playground/agents/**`, or `p3.cli` exposing task names to a user.

### `awarenessContext` metadata key carries the input-only shape

S2 (MEDIUM), second landing of wave-2 V1 (`BACKLOG.md`, "AwarenessContext renamed…"). The
`execution_strategy` Step's `metadata.awarenessContext` holds topology…risk but no `evaluation`,
while `CONTEXT.md:68` defines the term as including it. The type rename is `playground/strategy/**`;
the payload key lands with whoever builds the stored shape.
**Trigger:** `p3.strategy-telemetry`.

### `p3.strategy-telemetry` must remove the interim decision Step, not add beside it

Sc1 (MEDIUM). `recordStrategyDecision` is documented as deliberately-not-a-Decision, interim
until the real wire entity exists. If `p3.strategy-telemetry` adds without removing, one verdict
travels twice.
**Trigger:** `p3.strategy-telemetry`.

### Three copies of the playground test-support pair

S7 (LOW). `recording-transport.ts` + `fake-scheduler.ts` now exist in three test trees.
**Trigger:** the fourth copy, or `p3.cli` needing a fake scheduler.

### Doc and robustness residue in `mock-agent.ts`

S3 false single-run doc claim; S4 no `finally` around the telemetry lifecycle (unreachable via
MockProvider today — exemplar concern, not defect); S5 undefined-slot guard `return`s where
`continue` belongs; S6 determinism pinned only on the degenerate single-task path (Reviewer
verified parallel-mode byte-identity by hand; nothing in the suite pins it).
**Trigger:** next edit to `playground/agents/mock-agent.ts`.

## Discovered during p3.cli, filed at the Phase 3 wave-4 gate (2026-08-27)

### `TelemetryClient.flush()` can abandon a retry wait outside `shutdown()`, exiting 0 with no error

Reproduced by the `p3.cli` Builder against an unreachable API. `Client.schedule()`
(`platform/telemetry-sdk/src/client.ts`) sets `keepProcessAlive: this.draining`, true only
inside `performShutdown()`. A plain `await flush()` needing a retry backoff arms an unref'd
timer; in a short-lived script Node exits before it fires — the `flush()` promise is silently
abandoned and the process exits 0 with no output, no error, no telemetry stats. Same shape as
the already-fixed MockProvider R1 bug, one layer up. Repro: default `maxRetries` (3) against
`http://localhost:3001` with nothing listening -> `agent.run()` never resolves, exit 0, zero
stdout. Workaround in `playground/cli/happy-path.ts` today: `telemetryConfig: { maxRetries: 0 }`
(no backoff ever scheduled) — not a fix. Fix location: `platform/telemetry-sdk/src/client.ts`
(`schedule()` / `deliverBatch()`), outside every `playground/**` lane's surface.
**Trigger:** next edit to `platform/telemetry-sdk/src/**`, or any consumer calling `flush()`
without `shutdown()`.

## Discovered at the Phase 3 wave-4 gate — Reviewer over `2649e96..HEAD`, p3.cli + p3.strategy-telemetry (2026-08-27)

1 blocking (S-2, fixed at the gate: false "bounded by construction" doc claim in
`playground/workflows/execution-strategy.ts` — corrected to name `risk.reasons` as the one
unbounded caller-supplied field and the SDK's drop-not-truncate backstop). S-6 stale pointer
and Sc-D graph-surface overlap also fixed at the gate. Non-blocking residue below, filed with
triggers. Validator PASSED (653/653, Sc1 removal verified, 3 mutation kills).

### CLI telemetry line omits two drop counters and exit code ignores delivery

S-1 (MEDIUM). `playground/cli/happy-path.ts:93-104` prints 5 of 7 counters — `droppedTooLarge`
and `droppedAfterShutdown` omitted, both provably 0 today, but this wave made
`droppedTooLarge` newly plausible (large nested `rawContext`). Exit code is independent of
delivery. **Trigger:** `p4.payload-safety`, or the Phase 3 phase gate citing this command as
delivered-path evidence.

### `recordStrategyDecision` rebuilds the awareness context instead of receiving it

S-3 (LOW). `playground/agents/mock-agent.ts:436-439` vs `:354-358` — the recomputation carries
the §14 grouping key and stored provenance; nothing asserts the two contexts are equal. If
`buildDefaultAwarenessContext` ever gains a run-dependent input, `rawContext` silently stops
being the context the verdict came from. Thread the one object through.
**Trigger:** `p4.sdk-decisions`.

### `rawContext` spread is shallow — caller can mutate queued telemetry

S-4 (LOW). `execution-strategy.ts` `{ ...context }` leaves nested objects by reference; SDK
queues the envelope by reference and serializes only at the size check. A caller reusing one
`AwarenessContext` across runs can retroactively alter queued-but-unflushed telemetry. Same
class as the wave-2 seed-aliasing repair. **Trigger:** `p4.payload-safety` (safe serialize).

### `--seed=` parses to 0; space form and unknown flags silently ignored

S-5 (LOW). `happy-path.ts:59-68` — `Number('') === 0`; `--seed 42` and typo'd flags yield a
default-seed run that looks parameterised. Default-case test is a self-comparison pinning
nothing. **Trigger:** `p6.seed-repro`.

### Decision-entity DoD line must stay explicitly unchecked at the phase gate

Sc-A (MEDIUM). "The decision reaches the Platform as an `execution_strategy` Decision and is
retrievable" is unmet by design — payload rides as Step metadata until `p4.sdk-decisions`.
Hazard: a phase-gate reader sees `decisionType: 'execution_strategy'` in metadata and checks
the box. The string is there; the requirement is not. **Trigger:** Phase 3 phase gate, then
`p4.sdk-decisions`.

### No redaction anywhere on the rawContext path

Sc-B (MEDIUM). "`rawContext` is redacted and size-capped per §15" — no redaction exists;
capping is the SDK's 64 KiB whole-event drop. **Trigger:** `p4.payload-safety`.

### Delivered-path evidence for happy-path does not exist in the tree

Sc-C (MEDIUM). DoD "creates a complete Run visible in LenGentic" — every automated assertion
is on the undelivered path (`delivered=0 droppedUndeliverable=12`, exit 0). **The Phase 3
phase gate must run `pnpm playground:happy-path` against `pnpm dev` and cite delivered
counts, or record the line unverified.** **Trigger:** Phase 3 phase gate (mandatory).
**Satisfied 2026-08-30 (gate attempt 2):** the F1 repair re-ran the live delivered path —
seed 20260830, first run accepted=12, re-run duplicate=12 with the "no new data was
recorded" note, HTTP read-back + row counts:
`.artifacts/evidence/3/phase-gate/repair-1/ac13-dod-header-claim.txt`. The pre-repair
evidence (`tester/run-A1.stdout`, `db-A1.txt`, `api-run-A1.json`) is superseded — the repair
changed every seed → runId mapping.
**Residue (repair-1 Reviewer S-6, folded here):** the F2 fix pins every spec spawn to an
unreachable endpoint, so no automated test exercises the delivered path at all —
`persistence: accepted>0`, the "no new data was recorded" note, and delivered-run
byte-identity are manual-evidence-only. A delivered-path spec variant would close both this
and the original Sc-C mandate permanently. **Trigger:** `p4.*` work touching the CLI or SDK
delivery path.

### Batch-scoped path-overlap gate cannot see overlap between DONE nodes

Sc-D residue (LOW). Fixed the instance (surface narrowed back to `playground/workflows/**`),
but `pathOverlaps` in `scripts/lanes.ts:305-315` only compares units inside one dispatch
batch — two DONE nodes sharing a surface would pass R7/R8 on a repair re-dispatch.
**Trigger:** next graph surface amendment, or a repair wave re-dispatching DONE nodes.

## Discovered at the Phase 3 phase gate — Reviewer over `0da0e9f..4673baf` (reviewed 2026-08-27, flushed 2026-08-30)

0 blocking of 8. Full report: `.artifacts/evidence/3/phase-gate/reviewer/review-diff.md`.
Tester findings F1–F5 are deliberately NOT here — they are the gate's RED and are repair
work, tracked in `.artifacts/evidence/3/phase-gate/tester/README.md` and the gate record.
Standing note: wave-4 S-1 above ("CLI telemetry line omits two drop counters…") had
"the Phase 3 phase gate citing this command as delivered-path evidence" as its trigger; the
gate did cite it, so S-1 is now **due**, not deferred.

### `suite.only` invisible to the BLOCK-severity focused-test rule

S1 (MEDIUM). `scripts/check-integrity.ts:89-93` — `suite` is in `SKIP_OPTION_CALL_NAMES` but
not `FOCUS_CALL_NAMES`; `bench` the reverse. `suite()` is first-class `node:test` API and this
phase introduced `node:test`. Latent: nothing calls `suite()` today. **Do:** add `suite` to
focus set, `bench` to skip receivers, both scenarios to `scripts/check-integrity/selftest.ts`.
**Trigger:** first use of `suite()` anywhere, or next edit to `scripts/check-integrity.ts`.

### `pnpm check:integrity-self` is run by nothing

S2 (MEDIUM). `package.json:38` declares it; not in `pnpm gates`, not in CI, not in the
CLAUDE.md CI-only list. The 19 selftest scenarios are the regression guard for the exact
blind spot the wave-2 gate found; unwired, the next blind spot returns silently. **Do:** CI
step beside `check:probes`, or fold into `check:integrity`. **Trigger:** next edit to
`scripts/check-integrity.ts`, or next CI workflow change.

### CI never runs `pnpm check:integrity` at all (pre-existing)

Adjacent to S2, pre-existing, not the Phase 3 diff. `ci.yml:40-52` runs gate steps
individually and never runs `pnpm gates`, so `check:integrity` does not run in CI.
**Trigger:** next CI workflow change.

### Three shipped comments point the reader at an empty staging file

S3 (MEDIUM). `playground/agents/mock-agent.ts:24`, `playground/determinism/test/seed.spec.ts:5`,
`playground/determinism/test/telemetry.spec.ts:4` cite `.artifacts/backlog/pending.md`, which
is empty — the findings live in `BACKLOG.md` (seed-domain entry at :2391). Same defect the
wave-4 gate fixed as S-6, remaining three instances. **Do:** repoint all three at `BACKLOG.md`
plus section heading. **Trigger:** next edit to any of the three files.

### `API_PORT` assigned to a CLI that ignores it

S4 (LOW-MEDIUM). `playground/index.ts:33-34` says "reading the environment is the CLI's job";
`playground/cli/happy-path.ts` hardcodes `PLAYGROUND_DEFAULT_ENDPOINT`, no `--endpoint`, reads
nothing. With `API_PORT` ≠ 3001 the happy path posts to a dead port and exits 0. **Do:** read
`process.env.API_PORT` in `happy-path.ts`, or reword the seam comment to scope it as future
work. **Trigger:** `p4.*` work touching the CLI, or first run against a non-default port.
**Narrowed 2026-08-30 (repair 1, Reviewer Sc-3):** `resolveEndpoint`
(`happy-path.ts:103-107`) now reads `PLAYGROUND_ENDPOINT`, so the CLI is no longer
env-blind; `API_PORT` specifically is still ignored — that half stands.

### cwd-derived spawn paths; `pnpm test` writes to a live dev DB

S5 (LOW). `playground/cli/test/happy-path.spec.ts:46`, `playground/providers/test/process-exit.spec.ts:24`
build spawn paths from `process.cwd()` (breaks `node --test` from root), and with `pnpm dev`
up the spawned happy-path runs persist real Runs into the dev DB as a side effect of
`pnpm test` (confirmed by tester F2: `--seed=1` run found in DB, created by the spec).
**Do:** derive from `import.meta.dirname`; consider a guaranteed-closed port for CLI specs.
**Trigger:** next edit to either spec, or first cross-package test invocation.
**Narrowed 2026-08-30 (repair 1, Reviewer Sc-3):** the live-DB half is closed —
`happy-path.spec.ts` now pins every spawn to `UNREACHABLE_ENDPOINT` (`:83-91`), so
`pnpm test` no longer writes real Runs. The cwd-derived-spawn-path half stands.

### `MockAgentRunResult.strategy` doc contradicts itself

S6 (LOW). `playground/agents/mock-agent.ts:109-111` — "the verdict this run actually followed
… present even when Plan failed before Execute ever started": both halves cannot hold; when
Plan fails no `execution_strategy` Step is emitted yet `strategy` is populated. Behaviour
right, sentence wrong. **Do:** "the verdict this run's Execute phase would follow; emitted as
telemetry only if Execute actually starts." **Trigger:** next edit to `mock-agent.ts`.

### Harness change rode along in the phase diff (residue = S2)

Sc1 (MEDIUM). `scripts/check-integrity.ts` (+216/−17) + selftest (+181) — no DoD line asks
for it; recorded by Reviewer as justified gate repair (the scanner could not see `node:test`
skips), not leakage. Kept here because its residue is S2 and the pattern (harness work riding
phase diffs) is worth watching. **Trigger:** next harness change inside a phase diff.

### Deny floor blocks the Write tool on the worker envelope path it mandates

Found by this gate worker (2026-08-30), harness defect. `.claude/autopilot-permissions.json`
denies `Write(./.autopilot/**)` (group 4, "a worker that can rewrite the run's own bounds"),
but the worker brief and `scripts/autopilot/worker.ts:61` mandate the outcome envelope at
`.autopilot/handoffs/<worker>.json` — the only channel for ANY outcome, including BLOCKED.
Workers fall back to allowed `Bash(node:*)` to deliver it, which also proves the deny is
cosmetic against Bash for the rest of `.autopilot/**` (state.json, leases). **Do:** carve the
envelope path out of the deny (e.g. deny `.autopilot/state.json` + `.autopilot/leases/**`
specifically), or have worker.ts accept the envelope from an undenied staging path.
**Trigger:** next edit to `.claude/autopilot-permissions.json` or `worker.ts`.

### `tsx` dependency justified only in comments

Sc2 (LOW). `playground/package.json` adds `tsx@^4.20.6`; justification (node:test needs a TS
loader, vitest is not a playground dependency) lives only in test-file doc comments.
**Do:** one line in `playground/index.ts` module doc or the package README.
**Trigger:** next `playground/package.json` edit.

## Discovered at the Phase 3 phase-gate repair 1 (2026-08-30, flushed at gate attempt 2)

Source: Architect F1 decision, `.artifacts/evidence/3/phase-gate/repair-1/architect-f1-decision.md`
§"Deferred" — paste-ready text there is authoritative.

### `playground:happy-path` exposes only `--seed`; context variation cannot be driven from the CLI

B-1 (MEDIUM). The F1 repair made a varied `contextSeed` land as its own Run, but the CLI
still parses one flag, so the Phase 6 corpus ("runs that vary in context but not in
outcome", `MVP_PLAN_V3.md:1641-1643`) cannot be produced from the shipped command.
**Do:** `--context-seed=` and whatever else Phase 6's corpus shape needs, decided then.
**Trigger:** Phase 6, first corpus generation.

### SDK discards `IngestResponse.results[]`; a REJECTED event's code and message are invisible

B-2 (MEDIUM). The repair surfaced the three counts (`stats().serverRejected` etc.), but the
per-event `{eventId, status, error}` array (`platform/shared/schema/ingest.ts:69-74`) is
still dropped in `deliverBatch`. **Do:** a `TelemetryDiagnostic` per rejected event carrying
the server's code (new public `TelemetryDiagnosticCode`). **Trigger:** first event-level
rejection observed in practice, or `p4.payload-safety`.

### No diagnostic when a server's batch accounting does not add up

B-3 (LOW). `serverAccepted + serverDuplicate + serverRejected` should equal `batch.length`
for every delivered batch; nothing checks it. **Do:** compare and emit a diagnostic on
mismatch. **Trigger:** next edit to `platform/telemetry-sdk/src/client.ts`'s delivery path.

### Seeded-id collision is a host obligation the SDK never states

B-4 (LOW). Any host injecting a seeded `IdGenerator` can mint one runId for two scenarios
and have the second silently deduplicated by `(runId, eventId)`; the SDK README's
determinism section does not warn about it. **Do:** one README paragraph pointing at
`playground/agents/scenario-seed.ts` as the worked example. **Trigger:** first
non-Playground consumer of the seeded injection point.

## Discovered at the Phase 3 phase gate — Reviewer over repair 1 `4673baf..8a36a0c` (2026-08-30)

Verdict PASSED, 0 blocking. Full report:
`.artifacts/evidence/3/phase-gate/reviewer/review-repair-1.md`. Sc-1/Sc-2 applied to
`repair-verdict.md` at the gate; Sc-3 narrowed S4/S5 above; Sc-4 is INFO, recorded in the
report only. S-6 folded into Sc-C (below).

### `scheduler` exclusion from the scenario seed rests on an untested ordering claim

S-1 (MEDIUM). `playground/agents/scenario-seed.ts:17-21` excludes `scheduler` from the
seed-derivation denylist on the claim that scheduling changes timing, never wire bytes. True
for both in-repo schedulers (deadline-ordered), but `Scheduler` documents no ordering
guarantee and is a public `MockAgentConfig` field — a caller-supplied non-deadline-ordered
scheduler gives same runId + different bytes, F1's exact shape. `scenario-seed.spec.ts:105-116`
tests the property that would mask this, not reveal it. Also: `telemetryConfig` now carries
`endpoint`, a destination, so the stated justification no longer describes the exclusion.
**Do:** add an ordering guarantee to `Scheduler`'s doc plus a byte-identity test across two
schedulers, or narrow the justification to "no in-repo scheduler reorders" citing both
implementations. **Trigger:** next edit to `scenario-seed.ts`, or first caller-supplied
`scheduler`.

### ERR-2: `ScenarioSeedError` wrapped without its cause

S-2 (MEDIUM-LOW). `playground/agents/mock-agent.ts:323` rethrows as
`MockAgentConfigError(error.message)` — type, stack, nested cause lost. ERR-2 is `[MUST]`;
judged non-blocking because no error class in the repo preserves `cause:` yet and the
message survives verbatim. **Do:** `cause` parameter on `MockAgentConfigError`
(`mock-agent.ts:102-106`). **Trigger:** next edit to `mock-agent.ts`, or a second wrapping
site in `playground/**`.

### `serverRejected` increment has no failing test behind it

S-3 (LOW-MEDIUM). All four tests in `platform/telemetry-sdk/test/server-counts.spec.ts:29-104`
use `rejected: 0`; deleting the increment at `client.ts:277` stays green. **Do:** one
response fixture with `rejected: 1`. **Trigger:** next edit to `server-counts.spec.ts`.

### Three residual silent seed aliases in `parseSeed`

S-4 (LOW). `parseSeed(['--seed=1','--seed=2'])` → 1 (second flag silently ignored);
`--seed=007`/`--seed=0000000042` accepted (leading zeros); `--seed=-0` → -0. Same classes F4
named; all visible in the printed banner. **Do:** reject a second `--seed=` occurrence;
decide whether leading zeros are an alias or an accepted spelling and say so at
`happy-path.ts:59-62`. **Trigger:** next edit to `parseSeed`.

### Byte-identity spec filters a line that is deterministic in its own configuration

S-5 (LOW). `playground/cli/test/happy-path.spec.ts:152-169` filters the `persistence:` line,
but every spawn pins `UNREACHABLE_ENDPOINT`, so the counters are structurally 0 in both runs
— the unfiltered `first.stdout === second.stdout` was available. Latent: non-global
`String.replace` removes only the first match. **Do:** assert full equality unfiltered while
the endpoint is unreachable, or move the filter behind an explicit delivered-path variant.
**Trigger:** next edit to that spec.

## Discovered at the Phase 3 phase gate — Tester pass 2 (2026-08-30, recorded at gate repair 2)

### Tester-2's N1–N5 register was lost with its worker; only N3 survives

N3 (MEDIUM). Tester pass 2 (`.artifacts/evidence/3/phase-gate/tester-2/README.md`) closed
F1–F5 and opened five new findings, but the worker exited without an outcome envelope and
the README truncates at line 174 — N1, N2, N4, N5 were never written to disk. The surviving
substance of N3: the SDK half of the persistence-count surfacing is mutation-protected
(README M4a, `server-counts.spec.ts` fails on the increment mutation), **the CLI half is
not** — nothing kills a mutation of the `persistence:` line or the "no new data was
recorded" note in `happy-path.ts`. Same class as Reviewer S-3/S-5 and the Sc-C residue
above; fold the fix into the Sc-C delivered-path spec variant. **Trigger:** Sc-C, or next
edit to `playground/cli/happy-path.ts`.

## Discovered at the Phase 4 dispatch of `p4.wire-decisions` (2026-08-30)

### A worker killed by an API rate limit must not count as a spent repair attempt

**Source:** the Phase 4 escalation of run `d9c2177c` — three consecutive workers on
`p4.wire-decisions` (`dispatch-…b8b1399a`, `repair-…9459002f`, `repair-…f8fc7d67`) each
exited 1 with no outcome envelope. All three stdout logs carry the same terminal record:
`"error":"rate_limit"` / `"You've hit your session limit · resets 3:50pm (Asia/Jerusalem)"`.
No packet work was attempted in any of them.

`supervise.ts` `bumpRepair` (scripts/autopilot/supervise.ts:359) increments
`repairAttempts` on any non-zero worker exit, so an infrastructure death is indistinguishable
from a failed recovery strategy. Three phantom attempts against a bound of 2 tripped trigger
5 and stopped an unattended run that had not yet tried anything once. `grep -rn "rate_limit"
scripts/` returns nothing — the supervisor has no rate-limit awareness at all.

This inverts `repair-policy.ts`'s own definition: "an attempt IS a strategy" — a worker that
never ran executed no strategy. It also survives `resume`, which clears the escalation but
not `repairAttempts`, so the node resumes with 1 real attempt left instead of 2. That
direction is safe (repair-policy.ts:23 — tightening needs no authority), which is why this is
deferred rather than blocking.

**What would make it worth doing:** a second unattended run stopped this way. The fix shape
is to classify a worker exit before counting it — a startup-phase death with no assistant
turn (rate limit, auth failure, spawn error) is a retry, not an attempt — and to have
`resume` report the phantom count it is carrying. **Ruled out:** raising `--max-repairs` as
the remedy; that raises the escalation bar for real failures too and needs a naming record.
**Trigger:** next recurrence, or next edit to `supervise.ts` repair accounting.

## Discovered at the Phase 4 integration of `p4.wire-decisions` (2026-08-31)

### No node owns the ingest write path for the four Phase 4 entities

**Source:** `p4.wire-decisions` (`b37a95d`). The five schemaVersion `'2'` types now parse and
`p4.entities` (`2d38a9c`) created the Decision / ModelCall / ToolCall / Error tables, but
nothing writes them. `merge-rules.ts` folds Run and Step lifecycle state and nothing else, so
`TelemetryService.ingest` rejects all five event-level with `EVENT_TYPE_NOT_INGESTIBLE` —
deliberately, because routing them through `entityKindOf`'s Run/Step split would upsert a
Decision id into the Step table and accept-and-drop would return ACCEPTED for an event nothing
stored (`.artifacts/evidence/4/p4.wire-decisions-seam.md`).

The gap is in the graph, not the code. `p4.attestation` owns `platform/api/src/**` with
`platform/api/src/telemetry/**` forbidden (the amendment at `f5e01c1`, which was correct:
two nodes must not claim `event-mapping.ts`). The ingest pipeline lives inside that
exclusion. So as the graph stands, no node can both write the persistence and delete
`EVENT_TYPE_NOT_INGESTIBLE`, and Phase 4's DoD cannot close without an amendment.

Not escalated from the lane: it blocks no acceptance criterion of `p4.wire-decisions`, and
`p4.attestation` has not been dispatched yet, so nothing is stuck today.

**What would make it worth doing:** `p4.attestation` reaching DISPATCH — it is the first node
that hits the wall. The fix shape is one graph decision, not code: either lift the
`platform/api/src/telemetry/**` exclusion on `p4.attestation` now that
`p4.wire-decisions` is integrated and no longer holds the file open, or add a wave-2 node that
owns the ingest write path alone. **Ruled out:** letting `p4.attestation` widen its own
boundary at dispatch time — that is the rule `pnpm lanes check` exists to enforce.
**Trigger:** the dispatch of `p4.attestation`. Deleting `EVENT_TYPE_NOT_INGESTIBLE` and its
tests is the completion signal.

## Discovered at the Phase 4 wave gate (2026-08-31)

### `lintProbes` has no selftest, and its second blind spot is still open

**Source:** the Phase 4 wave gate of run `d9c2177c`. `pnpm flow next` returned `WAVE_GATE`
over four packets; two of them — `p4.attestation` and `p4.payload-safety` — had no dispatch,
no handoff, no code and no line in the wave diff. Both were fixed at the gate (probes narrowed,
`own.forbidden` now subtracted in `scripts/lanes.ts`). Full evidence:
`.artifacts/evidence/4/wave-gate/probe-lie-p4.md`,
`.artifacts/evidence/4/wave-gate/validator/report.md`,
`.artifacts/evidence/4/wave-gate/definition-of-done.md`.

Two residues.

**1. `lintProbes` is the only harness rule with no scenario in `scripts/lanes/selftest.ts`.**
`grep -n "lintProbes" scripts/lanes/selftest.ts` returns nothing; the 49 passing scenarios
cover dispatch and handoff rules only. It is proven today by firing on the live graph
(2 FAIL, both correct and named, then passing once the probes were narrowed), which is real
evidence but not a regression test — nothing keeps the `own.forbidden` subtraction alive
through the next edit. The reason it has none is structural: `lintProbes()` calls
`resolveGraph()` directly and takes no argument, so a scenario cannot hand it a fixture graph
without a parameter-injection refactor. That refactor is why this is deferred rather than done
at the gate.

**2. A probe is still satisfiable by a dependency that shares the node's surface.**
`insideSurface` is purely spatial. `p4.payload-safety` (`needs: [p2.sdk-core]`) and
`p2.sdk-core` both declare exactly `platform/telemetry-sdk/**`, so _any_ grep probe scoped to
that surface is satisfiable by its own dependency's output — by construction, not by accident.
That is how a §16 comment in `client.ts:142` from `c947268` (Phase 2) made the oracle report
§15 payload safety DONE before Phase 4 began. Nothing compares a probe against the surfaces of
the node's own `needs`. The gate closed the instance by choosing patterns (`captureToolIO`,
`Truncated`) that no other node can produce; the class is untouched. Note the existing
`has no path or absent probe — grep alone is weak evidence` WARN fired on both nodes and
blocked nothing — the warning was correct and inert.

**What would make it worth doing:** a third false green, or any new node whose `needs` shares
its `own.allowed`. The fix shape for (2) is one more check in `lintProbes` — a `grep` probe
whose target is inside the surface of a node in its own `needs` is a failure unless the
pattern is absent from that node's committed output; the cheap approximation is to require a
`path` or `absent` probe whenever surfaces overlap, which is the existing WARN promoted to a
failure for that case only. **Ruled out:** promoting the weak-evidence WARN to a failure
globally — 38 of 57 nodes carry it, so it would fail the graph wholesale and get suppressed
rather than fixed. **Trigger:** the next `lintProbes` edit (do (1) first — the parameter
injection is what makes (2) testable), or the next node whose `needs` shares its surface.

### `p4.attestation`'s probe directory is a guess the write-path decision may invalidate

**Source:** same gate. `p4.attestation`'s probe now reads
`grep attestOutcome platform/api/src/decisions`, because its old probe read
`platform/api/src`, which wholly contains its own `platform/api/src/telemetry/**` carve-out.
`platform/api/src/decisions` **does not exist**. It is inferred from this package's
one-module-per-concern layout (`common`, `config`, `health`, `prisma`, `runs`, `telemetry`) —
a convention, not a decision anyone made.

The unresolved write-path question (recorded at `6e221c2`, confirmed and re-scoped by the
Validator §6) may put attestation somewhere else entirely: if the resolution lifts the
`platform/api/src/telemetry/**` exclusion now that `p4.wire-decisions` is merged, the natural
home for `attestOutcome` is the ingest pipeline it must update, not a new sibling directory.
The probe then never matches and the node never reports DONE.

That direction is safe — it fails closed, and `repair-policy.ts:23` is the standing precedent
that tightening needs no authority — which is why the probe was narrowed rather than left
lying. But it is a guess sitting in the graph looking like a decision.

**What would make it worth doing:** the dispatch of `p4.attestation`, which is the same
trigger as the write-path entry above and should be resolved in the same sitting — settle the
ownership, then move the probe to wherever the work actually lands. **Ruled out:** leaving the
old `platform/api/src` probe in place until the decision is made; that is the false green this
gate exists to have caught. **Trigger:** the dispatch of `p4.attestation`.

### The autopilot permission floor forbids a worker its own outcome envelope

**Source:** repair attempt 2 of the Phase 4 wave gate, run `d9c2177c`, worker
`repair-gate-0f8e9a9b`. Evidence: `.artifacts/evidence/4/wave-gate/repair-3/repair.md`,
section "Second defect found".

`.claude/autopilot-permissions.json` denies `Write(./.autopilot/**)` and `Edit(./.autopilot/**)`.
`scripts/autopilot/worker.ts` requires every worker to write `.autopilot/handoffs/<workerId>.json`
or the supervisor records FAILED — after a clean exit, and when the work succeeded. The two rules
contradict, and `BLOCKED` is not an escape because reporting `BLOCKED` means writing that same
file. It has already cost real work: `repair-gate-5ee8525d` fixed `flow record`, committed
`2e29ba6`, and was journalled `RUNNING -> FAILED  exited 0 without a valid outcome envelope`, so
the supervisor learned nothing from a correct repair and spent another gate worker.

Two parts, both for a human — a worker cannot touch the floor, and should not be able to:

1. Narrow the glob. `Write(./.autopilot/handoffs/**)` is the supervisor's own mandated report
   channel and must be permitted; `state.json`, `journal.jsonl`, `leases/**`, `escalations/**` and
   the stop flag are the run's own bounds and must stay denied. The pattern language has no
   negation, so the denied subpaths have to be enumerated instead of the tree. Keep
   `Edit(./.autopilot/handoffs/**)` denied — writing your own report is not editing a peer's.
2. The floor is not currently a floor. `.claude/settings.local.json` allows `Bash(npx tsx *)` — an
   arbitrary script interpreter with full filesystem access — so every `Write`/`Edit` deny in the
   floor is reachable around it. Remove that allow or narrow it to a fixed script path. Until then
   `docs/decisions/0013-autonomous-execution-fails-closed.md` overstates what is enforced.

**What would make it worth doing:** part 1 the next time any worker must report; it is silently
converting successes into FAILED right now. Part 2 before the floor is cited as containment
anywhere. **Ruled out:** dropping the `.autopilot/**` deny wholesale — a worker that can rewrite
`state.json` or the journal can rewrite the run's own bounds, which is what the rule is for.
**Trigger:** the next supervised run, or any change to `.claude/autopilot-permissions.json`.

### `resolveGraph()` re-runs probes but `lintProbes` still cannot see a dependency's surface

**Source:** the same repair. Fixing the stale in-memory graph (`loadGraph()`) closed the reason
the supervisor could not see a probe repair, but it does not make a probe honest. `pnpm
check:probes` still passes a probe that a dependency sharing the node's declared surface can
satisfy — the mechanism by which `p4.payload-safety` reported DONE with no code, since it and
`p2.sdk-core` both declare `platform/telemetry-sdk/**`. Duplicate of the `lintProbes` entry above;
kept only as a cross-reference so the two are closed together. **Trigger:** the same sitting.

---

## Discovered while implementing `p4.payload-safety` (2026-08-31)

### `tool_call.recorded` has nowhere to put the sanitized `inputFingerprint`

**Source:** the §15 pipeline is `safe serialization → redaction → size cap → stable sanitized
fingerprint where required → enqueue`, and the SDK now implements all of it. But
`platform/shared/schema/tool-call-events.ts` has no fingerprint field, so the fourth step has no
wire destination. `platform/analysis-engine/src/tool-call.ts:22` declares
`ToolCallRecord.inputFingerprint` as "Caller-owned. The engine never sees raw tool input or
output — only this", and §20.2 groups a failing streak by `(runId, toolName, inputFingerprint)`.

The SDK exports `fingerprintOf(value)` so a caller _can_ compute the hash over sanitized,
canonicalized data — which is the part that matters, because it is what makes "never fingerprint
raw secrets" mechanical. What is missing is the field that carries it. Today the only way the
engine could obtain an `inputFingerprint` is for the ingest write path to derive one server-side
from `ToolCall.input` — which is the **truncated** value when the cap fired, so two identical
1MB inputs truncated at different points would fingerprint differently and the §20.2 streak would
silently fail to group. That is a false negative in a recommendations product, and it is invisible.

**Why not here:** `platform/shared/**` is `p4.wire-decisions`' surface and forbidden to this
packet. Adding a field is a wire-contract change with a schemaVersion question attached
(ADR 0005), which is a contract packet's decision, not a lane's.

**What would make it worth doing:** before `p5.repeated-failed` (5b wave 3) consumes
`inputFingerprint` for real. Until then no analyzer reads the field and nothing is wrong on disk.
**Options:** (a) add `inputFingerprint: z.string().nullish()` to `ToolCallRecordedPayloadSchema`
and have the SDK populate it from the uncapped sanitized value — the SDK is the only party that
still holds it; (b) derive it at the persistence edge and accept that a truncated input cannot
group. (a) is the only one that survives truncation. **Trigger:** the Phase 4 phase gate, or the
first packet that reads `ToolCallRecord.inputFingerprint`.

### `captureToolIO: false` reports `inputBytes: 0`, which reads as "the input was empty"

**Source:** §15's opt-out "disables input/output capture entirely while retaining timing and
success data", and `inputBytes`/`outputBytes` are non-nullable non-negative integers on the wire
(`tool-call-events.ts`), so the SDK must send _some_ number. It sends `0`. A reader cannot tell
"the host opted out of capture" from "the tool was called with no input" — and the two mean very
different things when a Run Explorer renders a tool call with nothing in it.

**Why not here:** the third state has to be expressible on the wire, and that is
`platform/shared/**`. Documented in `SafeToolIO`'s doc comment and in the SDK README rather than
left implicit.

**What would make it worth doing:** when `p4.run-explorer` renders ToolCall input/output — that
is the first consumer that has to choose what to draw. **Options:** a nullable `inputBytes`, or a
`capturedIO: boolean` on the payload. **Ruled out:** a sentinel like `-1`, which is the same
ambiguity with a worse type. **Trigger:** `p4.run-explorer`.

### §23's `RunSummary` type still lives in the API, so Ingestion Health has no shared vocabulary

**Source:** `platform/api/src/runs/run-summary.ts`'s own header records this as deferred: "the
read model is the right home — the Dashboard cannot import `platform/api/src/**`
(`pnpm check:boundaries`), so §23's DoD line 'Dropped-event count is visible in the Dashboard'
needs this vocabulary to be shared eventually. Recorded as a deferred item, not silently done by
widening a lane boundary." `p4.run-summary`'s `allowed_paths` excluded `platform/shared/read/**`,
so it could not move it.

`p4.read-model` owns both paths and could have. It did not, because its binding deliverable names
four collections — "RunDetailView gains decisions, modelCalls, toolCalls and errors" — and the
§23 roll-up is not one of them. Starting an adjacent deliverable inside a contract packet is the
shape `p4.run-summary`'s own amendment note argues against.

**Consequence today:** `GET /v1/runs/:id/summary` returns a shape only the API can name. The Run
Explorer's eighth required view, Ingestion Health, is the one that reads
`droppedTelemetryEventCount` — and that field is `null` by design (no wire field carries §16's
client-side counters), so the view's honest rendering is "no drop count has been reported", which
still needs the type to say it.

**Why not here:** scope. Not a boundary problem — the paths are already owned.

**What would make it worth doing:** before `p4.run-explorer` builds Ingestion Health. **Options:**
(a) move the `RunSummary` interface to `platform/shared/read/run-summary-view.ts` and have
`run-summary.ts` import it, keeping the aggregation in the API; (b) leave it and let the view
render from the detail response alone, which cannot answer the drop count at all. (a) is a type
relocation with no behaviour change. **Trigger:** `p4.run-explorer`'s next dispatch, or the Phase
4 phase gate — whichever comes first.

## Discovered at the Phase 4 wave 2 gate (2026-08-31)

Flushed from `.artifacts/evidence/4/p4.run-summary/deferred-backlog-entries.md`. That file
listed three entries; only the first reached `BACKLOG.md`, at commit `e50ffc0`. The other two
are below. `p4.run-summary`'s `allowed_paths` is `platform/api/src/**` and `checkOwnership`
accepts nothing but `.artifacts/**` on top of it, so the lane could not file them itself —
widening its own boundary to write a backlog item is what its stop conditions forbid.

### Nothing on the wire carries the SDK's dropped-event count, so a Phase 4 DoD line cannot be answered from stored telemetry

**Source:** `p4.run-summary`, 2026-08-31 —
`.artifacts/evidence/4/p4.run-summary/deferred-backlog-entries.md`. Independently reached in
Phase 2: `.artifacts/framing/phase-2-plan-facts.md:277-279`, "Nothing in §12's envelope or
`IngestResponse` carries a drop count — it is client-side state only."

§23 lists `Dropped telemetry event count` and says the SDK already counts drops. It does:
`platform/telemetry-sdk/src/client.ts` `stats()` returns `droppedOverflow`, `droppedInvalid`,
`droppedTooLarge`, `droppedAfterShutdown` and `droppedUndeliverable` — §16's five distinct
reasons. All five are **client-side state only**. `TelemetryEventEnvelopeSchema` has no field
for them, `IngestRequestSchema` has no batch-level field, `IngestResponse` runs server→client,
and no column stores them.

`MVP_PLAN_V3.md:1811` — "- [ ] Dropped-event count is visible in the Dashboard." — is a Phase 4
DoD line, and `p4.run-explorer` owns Ingestion Health in the UI. Neither node can satisfy it
from stored telemetry, because nothing is stored. `RunSummary.droppedTelemetryEventCount`
therefore ships as `number | null` and is `null` today; `0` was rejected explicitly, because it
asserts "no events were dropped" from the absence of a signal the platform never receives,
which is the green that lies. `run-summary.spec.ts` pins both halves — `null` when unknown, and
pass-through including a genuine `0` when a source exists.

**Why not here:** the fix is a `platform/shared/schema/**` wire change with a `schemaVersion`
question attached (ADR 0005), which is a contract packet's decision, not this lane's — and
option (c) is a plan change, not an implementation choice.

**Options:** (a) a batch-level `droppedSinceLastBatch` on the ingest request, folded into a
per-run counter at the persistence edge — cheapest, needs a schema field and a column;
(b) a dedicated `sdk.health` telemetry event type carrying all five counters, stored as an
entity — more faithful to §16, more schema; (c) accept that the count is client-side only and
rewrite the DoD line to say what the Dashboard can actually show.

**Cost of not doing it:** the Phase 4 DoD line stays unbindable, and Ingestion Health renders
"no drop count has been reported" forever. `summaryFor` in `runs.service.ts` already passes the
field explicitly rather than defaulting it, so whichever option lands is a one-line change at a
grep-able site. **Trigger:** the Phase 4 phase gate — the line cannot be checked off without
one of the three.

### `RunSummary.repeatedFailedActions` — ship it after `p5.repeated-failed`, never recompute it

**Source:** `p4.run-summary`, 2026-08-31; stated in the packet's own contract note.

§23 lists "Repeated failed actions". Its definition is §20.2's — same `runId`, same `toolName`,
same sanitized `inputFingerprint`, at least three _consecutive_ failures with no success
between — and that is `p5.repeated-failed`'s deliverable in `platform/analysis-engine`.
Computing it a second time inside the API would be a second definition of the analyzer, free to
disagree with the one the product ships.

The field is **absent, not null**, and `run-summary.spec.ts` asserts its absence so that a
well-meaning re-implementation turns a test red instead of shipping the divergence quietly.

**Why not here:** `p5.repeated-failed` is 5b wave 3 and has not landed; `platform/analysis-engine`
is outside this lane.

**Do:** once `p5.repeated-failed` lands, add the field to `RunSummary` sourced from the
analyzer's own output rather than recomputed. **Trigger:** `p5.repeated-failed` merging, or the
first consumer that asks §23 for the count — whichever comes first.

### A contract packet's per-node Validator, Reviewer and Watchdog are prose, and nothing checks they ran

**Source:** the Phase 4 wave 2 gate, 2026-08-31. `p4.read-model` is change class `contract`,
risk `high`. `pnpm oracle packet p4.read-model` prints its chain — "per packet: builder →
validator → reviewer → watchdog", "review cadence: per node — this class is inherited
downstream; review lands before the next lane builds on it". Only the Builder ran.
`.autopilot/handoffs/dispatch-p4.read-model-940687f2.json` reports DONE off the Builder's own
mutation sweep, and `pnpm lanes handoff .artifacts/handoffs/4-p4.read-model-builder.json` exits
0 with no Validator, Reviewer or Watchdog evidence anywhere in it. The same is true of every
Phase 4 contract node: `.artifacts/handoffs/` holds `4-p4.entities-builder.json`,
`4-p4.wire-decisions-builder.json` and `4-p4.read-model-builder.json` and no per-node companion
for any of them.

The rule itself is mechanical where it is enforced at all — `scripts/lanes.ts:593` computes
`requiredCaps` from `perPacketCaps(...)` and its own comment says "A chain this function prints
is a chain that gets dispatched, so this is where the rule either binds or stays prose." It
prints. Nothing reads it back. `scripts/flow.ts` only ever emits `agents` for a gate
(`gateAgents(..., 'perWave')` at :395, `'perPhase'` at :424), so the supervisor's DISPATCH
action carries no chain at all, and `scripts/autopilot/**` names no agent role outside its own
selftest fixtures. The chain reaches a dispatch worker as prose inside the packet brief and
survives or not on that worker's judgement.

**Consequence:** for `contract` — the one class whose whole point is that "everything downstream
inherits the mistake" — the review that is supposed to land _before the next lane builds on it_
can be skipped silently, and the handoff checker calls the result DONE. This is not the oracle
lying about what is on disk; it is the agent lifecycle lying about what was checked.

**Closed for this one node, not for the rule:** the wave 2 gate dispatched the missing Reviewer
and Watchdog over `743a3db` retroactively —
`.artifacts/evidence/4/wave-gate/wave-2/reviewer-p4.read-model.md` and
`watchdog-p4.read-model.md` — because `p4.run-explorer` dispatches next and that was the last
cheap moment. A gate catching this by hand is exactly the failure the mechanism exists to
prevent.

**Options:** (a) `pnpm lanes handoff` requires, for a node whose class has a non-empty
`perPacket` beyond `implement`, an evidence path per required capability — the same shape as the
existing "DONE requires a commit" rule; (b) `pnpm flow next` emits `agents` on DISPATCH as it
already does on the two gates, so the supervisor can dispatch the chain instead of hoping;
(c) leave it and accept that per-node review is advisory. **Ruled out:** trusting the packet
brief harder — the brief already says it plainly and it still did not happen.

**Trigger:** the Phase 4 phase gate, or the next `contract`-class node dispatched anywhere —
whichever comes first.

### `RunSummaryView` and §23's `RunSummary` collide by name before the relocation lands

**Source:** the per-node Reviewer owed to `p4.read-model`, run retroactively at the Phase 4 wave
2 gate — `.artifacts/evidence/4/wave-gate/wave-2/reviewer-p4.read-model.md`, finding S6.

`platform/shared/read/run-view.ts` already uses `RunSummaryView` to mean **a run list row**.
§23's `RunSummary` is the **metric roll-up** returned by `GET /v1/runs/:id/summary`. The two are
unrelated shapes one word apart, in the module the relocation entry above ("§23's `RunSummary`
type still lives in the API") proposes moving the roll-up into. `platform/api/src/runs/run-summary.ts`
documents the collision at its head; nothing in `platform/shared/read/**` does.

**Do:** whichever name survives, decide it at the moment of the move rather than after both are
exported from the same barrel. `RunSummaryView` for the list row and `RunMetricsView` (or
`RunSummaryMetrics`) for §23's roll-up keeps the reader honest. **Trigger:** the `RunSummary`
relocation above — same dispatch, do not split them.

---

## Discovered during the Karpathy-principles merge into `CLAUDE.md` (2026-09-01)

### Make REFAC-3 mechanical: a diff-scope check for churn outside the packet's surface

**Source:** merging the four `forrestchang/andrej-karpathy-skills` principles into `CLAUDE.md`
(2026-09-01). Three of the four already had a home in `docs/ENGINEERING_STANDARDS.md`; the
"Surgical Changes" principle was the only one whose enforcement is a person reading a diff.

`REFAC-3` says a change stays inside its blast radius, and `pnpm lanes check <id>` proves that at
**path** granularity — the lane wrote only inside `allowed_paths`. Inside an allowed file nothing
checks anything, so the failure mode the principle names is invisible to every rung of the
enforcement ladder: a packet edits its own file and, in passing, reformats a neighbouring
function, rewraps comments, or renames a local nobody asked about. Watchdog catches it by
reading, which costs a dispatch and a context window and scales with diff size.

The check that would hold it: per hunk in the diff, classify as behavioural or cosmetic
(whitespace-only, comment-only, pure reflow — `git diff -w` collapsing the hunk to nothing is the
cheap first approximation), then flag cosmetic hunks in files the packet's deliverables do not
name. Rung 5 of the ladder, `scripts/check-diff-scope.ts`, WARN not BLOCK — a legitimate
formatter run exists and only a reader tells the two apart, exactly as `TEST-2b` handles skips.

**Why deferred:** it is harness work with no Phase 4 Definition-of-Done binding, and the WARN it
produces feeds Watchdog, which already covers the case at higher cost but zero false-positive
risk. **Worth doing when:** a Watchdog scope pass misses this class in a real diff, or diffs grow
past the size where reading them per packet is affordable. **Ruled out:** BLOCK severity, and any
line-count or file-count proxy — `## DESIGN` rejects those by name for punishing cohesive code.

---

## Discovered at the Phase 4 wave 5 gate (2026-09-01)

Wave 5 is `p4.attestation` + `p4.run-explorer`, merged into `main` as `6d03010` and `d968837`.
The gate closed GREEN: `pnpm gates` exit 0, `pnpm test:integration` 6 files / 41 tests exit 0
against a real Testcontainers Postgres, Reviewer PASS 0 blocking, Validator PASS 0 blocking.
Everything below is non-blocking and filed with the trigger that should wake it.

### An attestation-first Decision row is permanently homed on the attester's `runId`

**Source:** Phase 4 wave 5 gate Reviewer, finding S1 —
`.artifacts/evidence/4/wave-5/reviewer/review-diff.md`.

`platform/api/src/decisions/decisions.repository.ts:30-39` states the invariant — "a
`decision.recorded` event is the authority on which run a decision belongs to" — and implements
only the half it can reach: `runId` is create-only, so a late attestation cannot re-home a row
that was already recorded. The other half is missing. When the **attestation arrives first**, the
row is created with the attester's `runId`, and the later `decision.recorded` never corrects it
because that write does not exist yet. `platform/api/src/runs/runs.repository.ts:277` lists
decisions `where: { runId }`, so the decision then surfaces under the wrong run in the Run
Explorer.

**Do:** `decision.recorded`'s write must set `runId` in its **update** branch, not only its
create branch — the mirror of the rule the attestation write follows. **Trigger:**
`p4.wire-decisions`, or whichever node lands the `decision.recorded` persistence path. Not a
defect in shipped code: nothing produces the row today.

### The Decisions card can claim an attestation above a field denying one

**Source:** Phase 4 wave 5 gate Reviewer, finding S2 —
`.artifacts/evidence/4/wave-5/reviewer/review-diff.md`.

`platform/dashboard/src/app/runs/[id]/decisions-card.tsx:79-81` derives the mark "attested for an
id nothing recorded" from `decisionType === null`, while the field below it can print
`Outcome attested by: UNKNOWN`. The fixture that pins this, `decision-02-orphan-attestation` in
`runs-pages.spec.ts`, sets `outcomeAttestedBy: 'UNKNOWN'` on a row this wave's write path can only
ever produce as `'CALLER'`. Unreachable today; wrong the moment a second producer of partial
Decision rows lands.

**Do:** derive the mark from attestation evidence (`outcomeAttestedBy === 'CALLER'`), not from the
absence of `decisionType`, and re-pin the fixture to a state the write path can actually produce.
**Trigger:** `p4.wire-decisions`, or any second producer of partial Decision rows.

### `UnsizedPayload` returns before the label that carries `truncated` and `bytes`

**Source:** Phase 4 wave 5 gate Reviewer, finding S3 —
`.artifacts/evidence/4/wave-5/reviewer/review-diff.md`.

`platform/dashboard/src/app/runs/[id]/telemetry-parts.tsx:146` does
`if (value === undefined) return null;` — returning before the label that carries the `truncated`
flag and the byte count. A tool call's `input` and `output` are `z.unknown()`, an omittable key,
so an API that stopped sending payloads would take the §15 truncation measurement away with them
and the card would say nothing rather than "truncated, payload not sent". Not reachable now:
`platform/api/src/runs/runs.repository.ts:183` yields `null`, never `undefined`.

**Do:** render the measurement label independently of whether the payload body is present.
**Trigger:** `p4.read-model`, or any change that lets `input`/`output` be omitted from the read
contract.

### `UnsizedPayload` collapses `null` into `undefined`, hiding a recorded decision's absent `rawContext`

**Source:** Phase 4 wave 5 gate Validator, finding 2 (MEDIUM) — verified live with a throwaway
`renderToStaticMarkup` probe, deleted after use.

`telemetry-parts.tsx`'s `UnsizedPayload` renders nothing for `value === null` and nothing for
`value === undefined`. But `Decision.rawContext` is `.nullable()` (always present), not
`.optional()` — `platform/shared/read/run-view.ts:136` — and `schema/decision-events.ts:54` marks
it `.nullish()` at write time too. So a **fully recorded** decision (`decisionType` present, it
went through `decision.recorded`) can legitimately carry `rawContext: null`, meaning "the caller
sent no context", which is a different fact from the attestation-only case. `DecisionRow` marks
the attestation-only case explicitly, keyed on `decisionType === null`; the recorded-with-null
case gets no mark and no evidence block, so nothing on screen distinguishes it from a render that
silently dropped the field. No fixture in `runs-pages.spec.ts` isolates the combination.

This is the exact "renderer collapses absence" failure `platform/dashboard/src/lib/run-telemetry.ts`
says in its own module doc that it exists to prevent, reappearing one layer down — for the one
field `MVP_PLAN_V3.md:1785` requires visible. No live-data impact today: `entityKindOf` returns
`null` for all five Phase 4 event types, so the whole path is unreachable.

**Do:** give `UnsizedPayload` the same three-state treatment `run-telemetry.ts` gives collections,
and add the missing fixture. **Trigger:** `p4.wire-decisions` — the moment a Decision row can
reach the Dashboard from real telemetry, this becomes live.

### `decisions.module.spec.ts` does not actually pin the module's `exports`

**Source:** Phase 4 wave 5 gate Validator, finding 1 (LOW). Mutation: emptying
`DecisionsModule.exports` (`[DecisionsService]` to `[]`) left 16/16 green — the only mutant that
survived in this wave.

`moduleRef.get(DecisionsService)` without `{ strict: true }` resolves from the whole compiled
test container regardless of what the module exports, so the assertion proves the provider is
constructible, not that it is reachable from outside. No impact today: nothing outside the module
injects `DecisionsService`.

**Do:** `moduleRef.get(DecisionsService, { strict: true })` in the wiring test of whichever module
first injects it. **Trigger:** the first sibling module that injects `DecisionsService` —
`p4.wire-decisions` or its successor.

### No test distinguishes last-processed-wins from last-observed-wins for `observedAt`

**Source:** Phase 4 wave 5 gate Validator, edge-case probe.

Every existing attestation test uses a monotonically **increasing** `observedAt`. A throwaway
probe with a _decreasing_ `observedAt` on the second call confirmed the repository does
last-**processed**-wins unconditionally, never last-**observed**-wins. That is consistent with
§14's "last write wins", but it is currently provable only by reading the code — no test would go
red if the behaviour changed.

**Do:** one test attesting out of order. **Trigger:** `p4.wire-decisions` — out-of-order telemetry
delivery is exactly the shape that exercises it, and is moot until the event is routed.

### `Mark`'s `tone` is a bare `string` where `Tag`'s is a union

**Source:** Phase 4 wave 5 gate Reviewer, finding S4 (style).

In `platform/dashboard/src/app/runs/[id]/telemetry-parts.tsx`, `Tag` types `tone` as `TagTone`
while `Mark` types it as `string`. A typo renders an unstyled chip with no compile error.

**Do:** narrow `Mark`'s `tone` to the same union. **Trigger:** the next edit to
`telemetry-parts.tsx` — a one-line change, not worth its own dispatch.

### Builder handoffs cite evidence paths that exist only inside the lane worktrees

**Source:** Phase 4 wave 5 gate Validator, finding 3 (LOW, process hygiene).

Both wave 5 handoffs cite `.artifacts/evidence/4/p4.attestation/mutation-and-commands.md` and
`.artifacts/evidence/4/p4.run-explorer/builder-run.md`. `.artifacts/` is gitignored, so those
files never travel with the merge — they exist only in `C:/CODE/lengentic-lane-p4-attestation`
and `C:/CODE/lengentic-lane-p4-run-explorer`. The underlying evidence is real and was read from
the worktrees during this gate, so this is not a green that lies; it becomes a dangling citation
the moment the worktrees are removed.

**Do:** copy a lane's evidence artifacts into the integrating tree as part of integration, the way
the handoff JSON itself already is. **Trigger:** whoever owns lane-worktree lifecycle — the same
dispatch that answers the standing request to clean up the 19 stale P2/P3/P4 worktrees.

### Clock-anomaly detection in the Run Explorer serves no Definition-of-Done line — kept deliberately

**Source:** Phase 4 wave 5 gate Reviewer, finding SC3 (scope).

`ToolCallClock` / `toolCallsWithClockAnomaly` and their two marks are unrequested work: a
contradictory clock is neither a lost event nor a truncated payload, so no Phase 4
Definition-of-Done line asks for them. Recorded rather than removed — the addition is small, it
mirrors the anomaly marks the Timeline card already carries, and it invents no measurement.

**Do:** nothing. This entry exists so the next scope pass finds the decision instead of
rediscovering the question. **Trigger:** none; delete this entry if the Timeline card's anomaly
marks are ever removed.

## Discovered at the `p4.entity-ingest` per-node contract cadence (2026-09-02)

Validator, Reviewer and Watchdog over commit `d9c0450`, plus the Coordinator's own adversarial
reproduction of Reviewer S1. The three `this-node` blocking findings (unscreened payload
timestamps, the stale `DROP_COUNT_NOTE`, the overclaiming test title) were repaired in the lane
and are not listed here. Everything below was judged out of scope for that packet's Definition
of Done. `BACKLOG.md` is outside `p4.entity-ingest`'s `allowed_paths`, so the lane could not file
these itself.

### A replayed `decision.recorded` silently rebinds a surviving attestation to a different option

**Source:** Phase 4 `p4.entity-ingest` Validator, finding V2, proven against real Postgres
(probe P3, `.artifacts/evidence/4/p4.entity-ingest/validator/probe-observations.txt`). Declared
in advance by the Builder as a bounded assumption in
`.artifacts/handoffs/4-p4.entity-ingest-builder.json`.

`DecisionsRepository.record()`'s update branch overwrites the whole recording-side column bag —
`decisionType`, `contextKey` and `selectedOption` included — and the response is `ACCEPTED`. The
attestation columns survive (V2 confirmed `outcome`, `outcomeAttestedBy` and `outcomeObservedAt`
all intact after a replay with a wholly different payload), so this is **not** attestation data
loss. What it is: an attested outcome can end up attached to a `selectedOption` the caller never
attested about, and a decision can silently move to a different group key.

**Do:** decide whether a replayed `decision.recorded` with a differing payload should reject,
version, or continue to overwrite. **Trigger:** Phase 5 — `contextKey` is the analyzers' group
key, so an aggregate built before the rebind cannot detect that its rows moved. `Decision` has
`createdAt` but no `updatedAt`, so there is currently no way to notice after the fact.

### Entity writes bypass the `IngestedEvent` ledger, so replay reports ACCEPTED and never DUPLICATE

**Source:** Phase 4 `p4.entity-ingest` Validator, finding V3, probe P4 —
`P4 IngestedEvent rows for p4-dec: []`. Also the Builder's own third `follow_up_required` entry.

The four new entity-write types never enter the dedup ledger at all. A replayed `eventId` reports
`ACCEPTED` a second time where a Run/Step replay reports `DUPLICATE`; even the same `eventId`
under a different `entityId` is accepted. Row-level idempotency holds — all four writers are
`upsert` keyed on the wire's own entity id — so nothing is corrupted. The cost is that
`IngestResponse.accepted` means "writes applied" for these types and "events newly stored" for
Run/Step: one field with two meanings in a single response.

**Do:** ledger-back the four entity types for replay parity, or document the split meaning in the
wire contract. **Trigger:** whoever first reasons about `accepted` as a count rather than as a
per-event status — a client-side retry metric, or an ingestion dashboard.

### A drop count reported for a run with no row yet is lost permanently

**Source:** Phase 4 `p4.entity-ingest` Validator, finding V4, probe P5c — `99` reported, run row
`null` before and still `null` after a later `run.started`.

`incrementDroppedCount` is `updateMany`-shaped: zero matched rows is a silent no-op. The
docstring justifies this by parity with `touchRunLiveness`, but the parity does not hold — a lost
liveness timestamp is re-established by the very next event, a lost counter is never
re-derivable. Reachable whenever a batch of only entity events precedes that run's own
`run.started`. Same-batch is safe (probe P5d): the fold runs after the group writes.

**Do:** buffer the count until the Run row exists, or accept and document the loss. **Trigger:**
the first out-of-order drop report seen in a real deployment.

### The drop counter has no idempotency key, so a retried batch double-counts

**Source:** Phase 4 `p4.entity-ingest` Validator finding V5 and Reviewer finding S3
(`ASYNC-5 [MUST]` — a retryable operation must be idempotent), reached independently.

`incrementDroppedCount` is a non-idempotent `+=` on a request the SDK is built to retry
(`platform/telemetry-sdk/src/transport.ts:81` classifies transport errors as `retryable`). Events
de-dupe through the `IngestedEvent` ledger; the counter does not. A `200` lost in transit
double-credits the drops. Not wrong today only because nothing populates the field.

**Do:** key the increment on something replay-stable — a batch id, or the ledger. **Trigger:**
`p4.sdk-drop-reporting`, the node that lands the producer. This becomes live the moment it does.

**Partially addressed, corrected 2026-09-03** (Phase 4 phase gate repair attempt 1 landed
`deliveryId`; repair attempt 2 closed what attempt 1 did not, and this entry's own
`Addressed` claim — unqualified, naming no residual — was itself an instance of the ledger
failure this entry is about, caught at the gate by Reviewer B3 and Tester F2 independently).
Two rounds:

Attempt 1 (Reviewer finding S1, `9050756`): `IngestRequestSchema` gained an optional,
client-generated `deliveryId` — the SDK mints one per batch in `TelemetryClient.deliverBatch`
(`platform/telemetry-sdk/src/client.ts`) and sends the identical value on every retry of that
batch, and `TelemetryRepository.incrementDroppedCount` folds the increment inside a
transaction guarded by a replay-ledger row, skipping the increment when that row already
existed. This closed the double-count for a batch retried WITHIN its own `deliverBatch` call.
It did not close a batch ABANDONED after the retry budget ran out: `acknowledgedDrops`
advances only on `delivered`, so the NEXT batch re-sent the same pending amount under a NEW
`deliveryId`, and a real reproduction (`.artifacts/evidence/4/phase-gate/tester/t2/p-sdk-4.cjs`)
measured 9 stored for 6 actually dropped — the exact overcount `client.ts:130-136`'s own
comment says cannot happen.

Attempt 2 (Reviewer B1/B3/B5, Tester F1/F2/F4) closed the rest: `client.ts`'s
`pendingDeliveryId` now carries the same replay identity across an ABANDONED batch too, not
only a retried one — the next batch reuses it until a `delivered` outcome clears it, so the
server's replay guard recognises a lost-response commit either way. Separately, the
replay-guard row itself moved out of `IngestedEvent` into its own table, `DropDelivery`
(`platform/database/prisma/schema.prisma`): reusing `IngestedEvent.eventId` as
`"drop:" + deliveryId` let a legal 124-128-char `deliveryId` overflow that column's
`VarChar(128)` (a 500 thrown after every event in the batch had already committed,
permanently unretryable — Tester F1), and put a synthetic key in the same value space a real,
caller-supplied `eventId` could collide with in both directions (Tester F4). `DropDelivery`'s
own `deliveryId` column holds exactly what the wire's `IdSchema` allows, no prefix, no shared
namespace. A zero-amount report is skipped from the ledger entirely (Tester F5) — adding zero
is idempotent by construction and needs no replay guard, so it no longer grows the table by
one row per flush.

**Residual, still open, and this time named:** reusing an abandoned batch's `deliveryId`
trades the overcount direction for the pre-existing, already-accepted undercount direction —
if the abandoned batch's first attempt actually committed server-side (response merely
lost), the reused id is already in `DropDelivery` and the server skips the WHOLE next
report, growth included, not only the part that would have double-counted. Same direction
`acknowledgedDrops`'s own doc comment already accepts for two other cases (an all-rejected
batch, a batch naming no existing Run row): the Dashboard reads LOW, never wrong-high.
Closing this fully still needs a per-count receipt on `IngestResponse` — a wire change,
`platform/shared` + `platform/api` both, out of scope for an SDK-only or repository-only
packet.

Regression: `platform/api/test/telemetry.integration.spec.ts` (attempt 1, retried-batch
double-credit) plus `platform/telemetry-sdk/test/drop-reporting.spec.ts` (attempt 2,
abandoned-then-reused `deliveryId` and the fresh id after a delivered batch); mutation-checked
both attempts (`.artifacts/evidence/4/phase-gate/repair-1/`,
`.artifacts/evidence/4/phase-gate/repair-2/`).

### `droppedSinceLastBatch` credits its full count to every run a batch names

**Source:** Phase 4 `p4.entity-ingest` Validator finding V6 (quantified: probe P6 returned
`{ p6a: 10, p6b: 10, actualDropsReported: 10 }`) and Reviewer finding S4. Declared by the Builder
as a bounded assumption and as `risks[0]` in its handoff.

`referencedRunIds` collects every distinct run the batch names and credits each the whole amount
— a 100% over-count at two runs, `(N x 100 - 100)%` at N. Probe P6 also showed `p6b` was named
**only** by an event the server rejected after parsing, and was still credited in full. Reachable
rather than hypothetical: one `TelemetryClient` owns one `BoundedQueue` and `queue.take()` is FIFO
across runs, so any process calling `startRun` twice mixes runs in one batch
(`playground/determinism/test/telemetry.spec.ts:24` and `:89` already do), and
`client.attestOutcome(decisionId, outcome, { runId })` takes an arbitrary `runId`.

The comment at `telemetry.service.ts:513` says each run "is still owed its **share**"; the code
gives each the whole amount. Neither full-credit nor division is true, so the cheapest honest fix
is presentational — the Dashboard label "Dropped telemetry events" currently carries no
qualification.

**Do:** get an explicit product decision on multi-run attribution. **Trigger:** the first batch
observed spanning two runs, or any change to the Dashboard's drop-count label.

### Entity events do not advance `Run.lastEventAt`

**Source:** Phase 4 `p4.entity-ingest` Validator, finding V8, probe P8.

Only the Run/Step group path calls `touchRunLiveness`. A run emitting nothing but Phase 4 entity
telemetry — decisions, model calls, tool calls, errors — looks stale to the liveness read even
while it is actively reporting.

**Do:** touch liveness from the entity-write path too. **Trigger:** the first liveness-driven
feature that matters (run-is-alive indicators, stale-run reaping).

### The entity-write path is one round trip per event, where the Run/Step path is one per group

**Source:** Phase 4 `p4.entity-ingest` Reviewer, finding S5 (`PERF-2`).

`persistEntityWrites` loops sequentially, up to `INGEST_LIMITS.maxEventsPerBatch: 500` round
trips. The Run/Step path was deliberately built the other way — "a 10-event batch for one Step is
one upsert, not ten" (`telemetry.service.ts:456`). Sequential ordering is genuinely required for
two events on the _same_ entity, but that does not require serializing across _different_
entities. Also here: `platform/dashboard/src/app/runs/[id]/page.tsx` now makes a second
sequential `await` fetch on every run-detail render.

**Do:** batch by entity, keeping same-entity ordering. **Trigger:** measured ingest latency, or
the first batch near the 500 cap. Not worth doing on speculation (`PERF-1`).

### ADR 0014's Detection clause asks for a run-summary assertion; the test asserts the column

**Source:** Phase 4 `p4.entity-ingest` Reviewer, finding SC2.

ADR 0014 Detection for decision 2 asks for "a test that posts a batch carrying
`droppedSinceLastBatch` and asserts **the run summary** reports the total". The integration test
asserts `prisma.client.run.findUnique(...).droppedTelemetryEventCount` — the column. The
column-to-summary-to-card links are each unit-tested (`runs.service.spec.ts`,
`runs-pages.spec.ts`) but never composed in one run.

**Do:** compose the chain in one end-to-end assertion. **Trigger:** `p7.e2e`, or the Phase 4
end-to-end proof if one is built first.

### Optional: per-reason drop breakdown

**Source:** `p4.entity-ingest` Builder `follow_up_required` #2; ADR 0014 decision 2 rejected it
explicitly.

§16 counts five distinct drop reasons — `droppedOverflow`, `droppedInvalid`, `droppedTooLarge`,
`droppedAfterShutdown`, `droppedUndeliverable`. The wire carries only their sum. The platform
therefore learns _how many_ events a client dropped, never _why_; anything reasoning about drop
causes must read SDK-side `stats()`.

**Do:** nothing unless product asks. ADR 0014 rejected the sixth entity and table as more
machinery than one DoD line is worth, and that reasoning still holds. **Trigger:** a product ask
for drop-cause reporting. Do not re-litigate ADR 0014 without one.

## Discovered at the `p4.sdk-entity-emitters` per-node contract cadence (2026-09-02)

Validator, Reviewer and Watchdog over `lane/p4.sdk-entity-emitters` @ `9f8358b`. The lane itself
passed all three. Both entries below are about **pre-existing** `platform/telemetry-sdk` code that
this diff did not modify (confirmed by `git diff main...HEAD`) — they were found because the new
`error.recorded` emitter is the first thing to put free-form prose on the wire, which is what made
the gap observable. `BACKLOG.md` is outside the lane's `allowed_paths`, so the lane could not file
them itself.

### §15's shipped redaction defaults miss most realistic credential-bearing strings, not just the mid-prose edge case

**Source:** Phase 4 `p4.sdk-entity-emitters` Validator, proven against a real
`createTelemetryClient` with a fresh transport — 8 cases, full wire payloads preserved at
`.artifacts/evidence/4/p4.sdk-entity-emitters/validator/redaction-probe-output.log` (lane
worktree). Sharpens the Builder's own `follow_up_required` entry #1, which framed this as secrets
"embedded mid-prose".

`defaultRedactor` has two rules: a **key** rule (`Authorization`, `/api[_-]?key/i`) and a **value**
rule for a string that _is_ a bearer token. The value rule is anchored at string start —
`/^\s*bearer\s+\S/i`. The framing "a key embedded mid-prose is not caught" undersells the gap,
because anchoring means the common case leaks too.

Redacted: `'Bearer sk-…'`, `'bearer sk-…'` (lowercase), metadata key `ApI_KeY` (mixed case).

**Ships in the clear:**

| case                                                                  | value on the wire                                          |
| --------------------------------------------------------------------- | ---------------------------------------------------------- |
| `'Authorization header was Bearer sk-live-FAKE-6666'`                 | full secret — the keyword is present, just not at index 0  |
| `'auth failed: apiKey=sk-live-FAKE-3030 is expired'`                  | full secret                                                |
| `'upstream token sk-live-FAKE-7777 rejected'`                         | full secret, no keyword to match                           |
| metadata key `'api key'` (space, not `_` or `-`)                      | full secret — the key regex allows `_`/`-` but not a space |
| `{ endpoint: 'https://api.example.com/v1?apiKey=sk-live-FAKE-3333' }` | full secret in a URL query under an innocuous key          |

A wrapped `Authorization` header in an error message is not an exotic input; it is what most HTTP
clients produce when they stringify a failed request.

**Corrected 2026-09-03, Phase 4 phase gate attempt 3 (Tester finding T3-F2).** This paragraph
previously read "Note this does **not** break Phase 4 DoD line 1, which is about tool _input_ and
is separately proven." That was false as written, and measurably so: the anchoring and key-name
limitations apply to tool input identically, and a live wire capture through the real SDK found
four secret shapes transmitted in the clear **in tool input** — a bare value under a
non-credential key, an array element, the secret used as an object key, and a bearer token not at
index 0 (`.artifacts/evidence/4/phase-gate/attempt-3/t6-wire.json`). The table above lists none
of them.

What is actually true: DoD line 1 is bound to §15's contract (`MVP_PLAN_V3.md:776-802`), which
ships defaults for three credential shapes and a caller `redact` hook for the rest, and the
implementation matches that contract exactly. The line holds on that reading, which is the
reading the gate accepted and recorded
(`.artifacts/evidence/4/phase-gate/definition-of-done.md`). It does not hold on the DoD
sentence read in isolation. That is a scoping fact a reader must be given, not one to infer —
see "Shipped redaction catches three credential shapes" in the attempt-3 flush section.

**Do:** decide whether the value rule should scan rather than anchor, and whether the key regex
should normalise separators. Both directions have a real cost `payload-safety.ts` already argues
against in its own header — a false positive costs a run a developer can no longer reconstruct —
so this is a product/security judgement, not a bug to fix reflexively. **Trigger:** any real
deployment shipping `error.recorded` off a developer machine, or the first security review of the
SDK. This is the entry to read first at that review.

### The redaction boundary is recorded as a comment, not as an assertion

**Source:** Phase 4 `p4.sdk-entity-emitters` Watchdog, finding `redaction-boundary-partially-asserted`,
confirmed by the Coordinator by reading `platform/telemetry-sdk/test/entity-emitters.spec.ts:300-329`.

The comment at that test says "Both halves are asserted here so the boundary is recorded rather
than assumed". Only one half is. The test supplies a **custom** `redact` hook and asserts the hook
reaches `path === 'message'` and scrubs it. Nothing asserts that the _shipped default_, with no
hook, leaves `apiKey=sk-live-FAKE-3030` on the wire — that claim lives only in the comment on
line 306.

The Validator proved the behaviour holds today. The point of recording a boundary as a test is
that it fails loudly when someone widens `defaultRedactor`, which is exactly the change the entry
above may eventually authorise. A comment does not do that.

**Do:** add one test — same message, no `redact` hook, assert the secret is present on the wire —
so the deliberate boundary breaks the build when it moves. **Trigger:** whoever acts on the entry
above; the two belong together.

---

## Discovered during the demo-readiness roadmap pass (2026-09-03)

Three gaps found by mapping every beat of `MVP_PLAN_V3.md` §25 to the work package that
supplies it. The mapping itself is now §30; the dated detail is
`.artifacts/framing/demo-readiness.md`.

### §25's closing move — the batch-iteration workload — has no owner

**Source:** the §25 → work-package mapping written as `MVP_PLAN_V3.md` §30, 2026-09-03.

§25 beat 6 requires running a batch-iteration workload and showing that LenGentic emits
nothing, then showing a low-diversity group at `SUPPRESSED / G2 context_diversity (2 < 5)`.
The string "batch-iteration" appears exactly once in the repository, at `MVP_PLAN_V3.md:2517`.
Phase 6 is exactly three scenarios — happy path, repeated failure, repeated decision — and
none of them is it. There is no graph node, so no `allowed_paths` contain it, no probe can
observe it, and no packet will fail for its absence.

This is not a nice-to-have beat. §25 argues it is the _only_ interesting one: "A tool that
produces recommendations is unremarkable. A tool that demonstrably declines to produce bad
ones is the thing worth showing." The claim the product makes is the refusal.

Three shapes are open and none is ruled out: extend Scenario 1, add a fourth Phase 6 scenario,
or drive the beat from the 5a negative fixtures, which already prove the iteration-vs-repetition
discrimination and the G2 suppression without a live agent run. The third is cheapest and is
the only one that needs no new `playground:*` command; it is also the one that shows a JSON
fixture rather than a running agent, which may be the wrong thing to put on screen.
**Trigger:** the Phase 6 frame, before any scenario packet is cut.

**Addressed 2026-09-03.** Folded into `p6.scenario3` as a second cohort, not a fourth scenario:
same command, same process, a low-diversity group that clears G1 and fails G2 with no
`Recommendation` row persisted. The third shape — driving the beat from 5a's JSON fixtures — was
rejected: it puts a fixture on screen where the demo's argument needs a running agent. The beat
is renderable because §22's response now exposes `evaluatedGroups` — every group the engine
evaluated, `SUPPRESSED` ones included — so suppression reaches the wire without becoming an
entity. `MVP_PLAN_V3.md` Phase 6 Scenario 3, §22 response shape, §25 beat 6 and §30.

### Two of the three advertised `playground:*` commands do not exist

**Source:** same pass. `MVP_PLAN_V3.md:2336-2340` against `package.json:41`.

The Phase 6 section advertises `pnpm playground:happy-path`, `pnpm playground:repeated-failure`
and `pnpm playground:deterministic-decision`. Root `package.json` defines only the first.
`pnpm playground:deterministic-decision` is also the second line of the §25 demo, so the demo
is unrunnable by its own text until that script exists.

Root `package.json` is a declared shared write surface, so a scenario packet cannot register
its own command without either widening its surface or having the line already there. This is
the same shape as `p5.spike-deleted` leaving `package.json:41`'s `spike` script dangling —
`pnpm gates` never invokes a `playground:*` script, so gates stay green with a command the
plan documents and the repository does not have. **Trigger:** the Phase 6 frame, together with
the entry above — whoever decides the scenario surfaces decides who writes those two lines.

**Addressed 2026-09-03.** Both lines registered in root `package.json` in the framing commit,
pointing at `playground/scenarios/repeated-failure/main.ts` and
`playground/scenarios/deterministic-decision/main.ts`. The coordinator wrote them, not the
scenario packets: root `package.json` is a declared shared write surface, and a scenario packet
that had to register its own command would serialise the wave against it — which is precisely
what made the two scenarios parallel-eligible once the lines were already there. The obvious
hazard, a script pointing at a file that does not exist yet, is why each scenario probe now
requires **both** the root script and the packet's own directory.

### `p6.scenario1` and `p7.readme` are the two concrete instances of the probe lie

**Source:** same pass; re-verified on `main` @ `f0244ba`. Instance list for the entry at
`BACKLOG.md:2135`, which names the class and whose trigger — "before the Phase 4 gate" — is now
imminent.

`p6.scenario1` probes `{kind: "script", name: "playground:happy-path"}`. That script exists at
`package.json:42` and was delivered by `p3.cli`. The node's own surface,
`playground/scenarios/happy-path/**`, does not exist as a directory at all. It is the whole of
Phase 6's reported `1/4`.

`p7.readme` probes three greps of `README.md` for `attested success`, `demotion` and
`G2|context_diversity`. All three strings are present at `README.md:128,144,159` — and
`README.md:12-15` says verbatim "**Status: Phase 1 of 7** … This README is rewritten as a
Phase 7 deliverable (`p7.readme`)". The file self-declares as unwritten while its probe reports
DONE. It is the whole of Phase 7's reported `1/5`.

So `pnpm oracle status` overstates Phases 6 and 7 by one node each; both are really `0/n`.
`pnpm check:probes` cannot catch either, because in both cases the probe does look inside the
node's own declared surface — it is the _deliverable_ that came from elsewhere, which is the
gap already described at `BACKLOG.md:2903`. **Do:** re-probe both against something only they
can produce — a `path` probe on `playground/scenarios/happy-path/` for the first, and for the
second a grep that fails while the "Status: Phase 1 of 7" banner is still in the file.
**Trigger:** with the class entry at `BACKLOG.md:2135`, before the Phase 4 gate.

**Addressed 2026-09-03.** `p6.scenario1` was not re-probed, it was retired: `p3.cli` already
ships the happy-path executable and its script, so the node was a wrapper that existed only to
satisfy a packet. The claim that had to survive — happy-path data produces no recommendation —
is an assertion, and `p7.e2e` owns it beside E2E 4. `p7.readme` keeps its node and gains two
probes only the rewrite can satisfy: a `cmd` probe that fails while `Status: Phase 1 of 7` is
still in the file, and a grep for `playground:deterministic-decision`, which the Phase 1 README
does not mention. `p7.docker-smoke`'s dependency on `p6.scenario1` was redirected to
`p5.recs-ui` and `p6.scenario3`, the packets that actually supply the demo. Phase 6 and Phase 7
now report `0/3` and `0/5` — the counts the snapshot said were the truth. The general class at
`BACKLOG.md:2135` is **not** closed by this: `pnpm check:probes` still cannot see a probe
satisfied by another node's deliverable, and the fix was per-node judgement both times.

---

## Cut from the MVP at the roadmap-parallelism pass (2026-09-03)

Two graph nodes were removed rather than deferred inside the plan. Both are recorded here with
the reasoning, because a cut whose reasoning is lost gets re-litigated as a gap.

### `p5.spike-deleted` — deleting `spike/` is not MVP work

**Source:** the roadmap-parallelism pass of 2026-09-03; the trigger-1 escalation recorded at
`.artifacts/framing/demo-readiness.md`.
**Trigger:** post-MVP cleanup, if ever.

`spike/` is the only on-disk record of the seven `counterexamples` rows where the spike
disagrees with the corrected grid **by design**
(`platform/analysis-engine/fixtures/expectations.ts:13-18`). While it exists it is the
independent cross-check on 5a's numbers, and CLAUDE.md's standing lesson — cross-agent
agreement is evidence of independence, never of correctness — is exactly what that
independence is for. Deleting it also dangles every `spike/aggregate.ts:133`-style citation in
the graph's node notes and in the evidence files.

The packet bought nothing the MVP needs, and it was escalation trigger 1 (hard to reverse)
classified `risk: low, mechanical`, which is the wrong shape twice over. Dropped from the graph
and from the Phase 5b Definition of Done. `pnpm spike` stays registered while the directory
does. If it is ever deleted, transcribe the seven rows first.

### `p6.real-provider` — the MVP requires zero paid API calls

**Source:** same pass. Escalation trigger 4 (credentials and external cost).
**Trigger:** post-MVP, optional, and only with a human holding the credential.

One optional real provider needed a paid credential, an `.env.example` schema change and
API-startup env validation. §25 never shows a real provider, so it supplied no demo beat, and
the node was already `optional: true` and excluded from Phase 6's denominator. Removed from the
graph, from the Phase 6 work packages and from both the Phase 6 and the §24 Definition of Done,
so that "zero paid API calls" is a property of the MVP rather than a property of the path
someone happens to take through it. Listed in `MVP_PLAN_V3.md` §27.

### `p6.scenario3`'s risk rating dropped from `high` to `medium` — watch it

**Source:** same pass.
**Trigger:** the Phase 6 wave-1 gate.

`R15` in `pnpm lanes decide` vetoes parallel dispatch for any `risk: high` lane, so this
rating is load-bearing for the Phase 6 fan-out, and lowering a rating to obtain parallelism is
the exact move `CLAUDE.md` forbids. The rating was lowered because the underlying boundary risk
was removed, not to clear R15: `high` recorded the packet's need to edit
`playground/agents/mock-agent.ts` from outside its own surface, and the resolved acceptance
criterion (one CLI process, ≥30 runs, no child-process spawning, each `MockAgent` still owning
its own client) is what removed that need. R15 measures boundary and irreversible-operation
risk; demo criticality is not that, and `p7.docker-smoke` carries it instead.

The judgement is reversible and it is the weakest link in the Phase 6 parallelism claim. If the
wave-1 gate finds this packet reaching outside
`playground/scenarios/deterministic-decision/**`, restore `risk: high` and serialise — do not
widen `allowed_paths`.

## Discovered at the `p4.sdk-drop-reporting` per-node contract cadence (2026-09-03)

### A delivered batch advances the SDK's drop baseline even when the server stores nothing

**Source:** Reviewer S1 at the `p4.sdk-drop-reporting` per-node contract cadence.
**Trigger:** whenever `IngestResponse` is next open for a field — or the first time a
Dashboard drop count is observed reading LOW against a client's own `stats()`.

`Client.acknowledgedDrops` advances by the whole snapshot on any `delivered` outcome, and
that advance is irreversible. But `IngestResponse` carries `batchId`, `accepted`,
`duplicate`, `rejected` and `results` — nothing about `droppedSinceLastBatch`. The far end
acknowledges the BATCH; it never acknowledges the COUNT. On two paths the server returns 200,
takes the number and stores none of it:

- every event in the batch fails `parseTelemetryEvent`, so the batch names no run and
  `TelemetryService.ingest`'s fold iterates an empty `referencedRunIds`;
- `TelemetryRepository.incrementDroppedCount` is an `UPDATE ... WHERE id = ...` that matches
  no row when the Run has not been created yet, and silently affects nothing.

Either way the drops are reported exactly once, land nowhere, and no later batch re-reports
them, because the client already counted them as carried. The Dashboard then reads LOW — it
under-reports loss rather than over-reporting it, which is the safer direction but is still a
number presented as fact that is not one. Reachable under ordinary SDK/API version skew: an
SDK emitting an event type the deployed API does not know fails the parse for the whole batch.

Not fixable inside `platform/telemetry-sdk/**`. A count is only honestly acknowledgeable if
the response says so, so the fix is a per-count receipt on `IngestResponse` (or a rule that
the fold must never be reached with an empty `referencedRunIds`), which is
`platform/shared/**` plus `platform/api/**` — both forbidden paths for the SDK packet that
found it. The comments on `acknowledgedDrops` and `TelemetryTransport.send` were corrected to
say CARRIED rather than ACKNOWLEDGED so the code no longer claims a guarantee it does not have.

### The SDK cannot clamp `droppedSinceLastBatch` to the bound its own wire contract enforces

**Source:** implementing `p4.sdk-drop-reporting`.
**Trigger:** whenever `platform/shared/**` is next open for a write — one export line.

`IngestRequestSchema.droppedSinceLastBatch` is `.max(MAX_DROPPED_SINCE_LAST_BATCH)`
(2^31-1) and REJECTS rather than clamps, deliberately: "a clamp would store a number the
client never reported". That makes an over-bound report a request-level rejection, which
loses the batch's events too, on every retry — the same permanent-poison shape R1 and R4
were repairs for, one layer further out. It does not repeat _identically_, it AMPLIFIES: an
undeliverable batch adds `batch.length` to `droppedUndeliverable` (`client.ts`), so the next
snapshot is strictly larger than the one just rejected, and also over the bound. The remedy
below is unchanged; only the severity narrative was wrong.

`Client.pendingDropReport()` therefore cannot bound what it sends, because
`MAX_DROPPED_SINCE_LAST_BATCH` is not re-exported from `platform/shared/index.ts` (only
`INGEST_LIMITS` and the ingest schemas are), and `platform/shared/**` is a forbidden path
for this packet. Hand-copying the number into the SDK would make a THIRD instance —
`platform/api/src/telemetry/wire-sanitize.ts` holds the second as `POSTGRES_INT4_MAX` — of a
constant whose whole defence is that nobody chooses it.

Not urgent: reaching the bound needs 2.1 billion dropped events in one process lifetime, and
the SDK's own counters are the only source. The fix is one line in `platform/shared/index.ts`
exporting the constant, then `Math.min` in `pendingDropReport()` acknowledging only what was
actually sent so the clamped remainder stays pending for a later batch rather than being
silently forgotten.

## Flushed at the Phase 4 phase gate, attempt 3 — Tester and Reviewer over `1e45516` (2026-09-03)

Batched in `.artifacts/backlog/pending.md` during repair attempts 1 and 2 and at the attempt-3
gate, flushed here in one edit per the `update-backlog` skill. Two entries below close or
re-date an item this same flush found stale — the ledger rule is "never deleted", so a closed
item carries its evidence line rather than vanishing.

### The SDK screens neither `U+0000` nor lone surrogates, and its stated trigger has fired

**Source:** `p4.sdk-entity-emitters` re-review, re-filed at the Phase 4 phase gate repair
attempt 1 (Reviewer finding S2, second half).

`p4.sdk-drop-reporting` landed at `9050756`, so this entry's original trigger has fired with no
successor node to re-point it at. Still reachable exactly as filed: `error.recorded`'s `message`
and `tool_call.recorded`'s `error` are caller-controlled free text the SDK ships without a
Postgres-representability screen, while `platform/api/src/telemetry/wire-sanitize.ts:52`'s
`containsUnsafeUnicode` rejects both server-side. A caller handing either field a lone surrogate
gets a server-side `REJECTED`, not a client-side drop the SDK's own `stats()` can see and count —
the SDK's contract is to drop _knowingly_, and this drop is invisible to it.

Explicitly scoped "re-file, do not fix" at the gate: screening client-side is a new structural
walk in `payload-safety.ts`, outside a gate repair's smallest-safe-change bound (ADR 0011
charter preference 7).

**Do:** add the same `containsUnsafeUnicode`-shaped screen to `payload-safety.ts`'s `text()`,
ahead of the size cap — ideally by factoring the predicate into `platform/shared/**` so client
and server share one implementation instead of two that can drift.
**Trigger:** the next node that touches `platform/telemetry-sdk/src/payload-safety.ts`'s `text()`,
or the first security review of the SDK.

### A truncation flag with a present-but-impossible byte count still renders "0 bytes lost"

**Source:** Phase 4 phase gate attempt-3 Tester finding T3-F1, `1e45516`. Probe and captured
wire: `.artifacts/evidence/4/phase-gate/attempt-3/t1-truncation.cjs`, `tester-report.md`.

`ToolCallRecordedPayloadSchema`'s `superRefine` (`platform/shared/schema/tool-call-events.ts:78-107`)
tests **presence** (`payload.inputBytes == null`), never **coherence**. `inputTruncated: true`
with `inputBytes: 0` is self-contradictory — a 0-byte original cannot have been truncated — and
is accepted, stored, and rendered. Measured: ingest `{"accepted":3,"rejected":0}`, read back
`{"inputTruncated":true,"inputBytes":0}`, dashboard health
`{"toolInputsTruncated":1,"truncatedOriginalBytes":0}` — so the Ingestion Health card reads
"1 tool input truncated" beside "0 bytes lost to truncation".

That is the exact rendering `CLAUDE.md` ## Product claims forbids and that `1e45516` exists to
prevent; the absent-count case it names _is_ correctly rejected. Caller-constructible only — the
SDK cannot emit it, since `payload-safety.ts` reports the measured original size. Same reach
class as repair-1 findings F4/B2, which this gate treated as legitimate.

**Do:** extend the `superRefine` from presence to coherence — reject a true truncation flag with
a byte count of `0`. Add the case to `platform/shared/test/parse/phase4-events.spec.ts`, whose
two current tests assert only the absent case (honest and incomplete; nothing pins coherence).
**Trigger:** the next change to `ToolCallRecordedPayloadSchema` or to the Ingestion Health card.

### Shipped redaction catches three credential shapes; four more reach the wire in tool input

**Source:** Phase 4 phase gate attempt-3 Tester finding T3-F2, `1e45516`. Fifteen fake keys
through the real SDK, wire captured by a forwarding proxy:
`.artifacts/evidence/4/phase-gate/attempt-3/t6-payload.cjs`, `t6-wire.json`.

`MVP_PLAN_V3.md:776-802` (§15) scopes the shipped defaults to "Authorization headers,
`/api[_-]?key/i`, bearer tokens" plus a caller `redact` hook, and
`platform/telemetry-sdk/src/payload-safety.ts:135-142` implements exactly those three. Measured
as transmitted **in tool input**, four shapes ship in the clear:

| shape                                                                    | on the wire |
| ------------------------------------------------------------------------ | ----------- |
| bare value under a non-credential key (`plain`)                          | full secret |
| array element (`arr[1]`)                                                 | full secret |
| the secret used as an object **key**                                     | full secret |
| bearer token not at index 0 ("please use Bearer sk-live-… when calling") | full secret |

Plus one in tool **output**. Three of the four are cleanly outside the three shapes §15 names.
The fourth — the unanchored bearer token — is the open product/security judgement already filed
under "the value rule is anchored at string start"; `BEARER_VALUE` is `/^\s*bearer\s+\S/i`.

**This does not fail Phase 4 DoD line 1**, which is bound to §15's contract in the same document
(`.artifacts/evidence/4/phase-gate/definition-of-done.md`, line 1). It does mean the shipped
default set is narrower than the DoD sentence reads on its own, and a reader must be told so
rather than left to infer it.

**Do:** decide, as a product/security call, whether the value rule should scan rather than
anchor, whether the key regex should normalise separators, and whether any value-shape rule
belongs in the defaults at all — `payload-safety.ts`'s own header argues against, because a false
positive costs a run a developer can no longer reconstruct. Whatever is decided, state the
shipped boundary in `platform/telemetry-sdk/README.md` as a contract rather than a note.
**Trigger:** the first security review of the SDK, or any real deployment shipping tool I/O off a
developer machine. Read this entry and the anchoring entry together.

### The per-run dropped-event count is not attributable when one batch spans two runs

**Source:** Phase 4 phase gate attempt-3 Tester finding T3-F3, `1e45516`. Previously filed and
held; **its own documented trigger — "the first batch observed spanning two runs" — has now
fired.** Live measurement: `.artifacts/evidence/4/phase-gate/attempt-3/tester-report.md`.

Real SDK, one client, two runs, one transient 503: 8 real drops all belonging to run A were
stored as 8 on run A **and** 8 on run B. The SDK reports one `droppedSinceLastBatch` per batch,
not per run, so `TelemetryService.ingest` folds the same amount into every run the batch
references. The Dashboard then shows both numbers as fact.

Bears directly on DoD line 6 and on `CLAUDE.md` ## Product claims: a visible wrong number is
worse than an absent one. DoD line 6 asks that the count be _visible_, and it is — the
never-reported / reported-zero boundary holds and is pinned by tests. Attribution is the part
that does not hold, and it is now measured rather than theorised.

**Do:** decide where attribution belongs — a per-run breakdown on the wire (an SDK change, since
the client currently cannot say which run a dropped event belonged to), or a documented
batch-level semantic with the card relabelled so it stops claiming per-run precision it does not
have. The second is much cheaper and may be the honest answer.
**Trigger:** now fired. Take it at the start of 5b or at the first ingest-path work, ahead of the
other drop-counter entries in this section.

### `IngestedEvent`'s "every accepted event is recorded here" is false for the five entity types

**Source:** Phase 4 phase gate attempt-3 Tester finding T3-F4, `1e45516`.

`platform/database/prisma/schema.prisma:184` says every accepted event is recorded in the
idempotency ledger. The ledger holds Run and Step only; all five Phase 4 entity types re-read
`ACCEPTED` on an exact replay, forever. Entity **state** is genuinely idempotent — the writes are
upserts and tokens are not doubled — so this is a divergence between the comment and the code,
not a data defect.

**Do:** correct the comment to describe what the ledger actually covers and why the entity types
are idempotent by a different mechanism, or extend the ledger. The comment is the cheaper and
probably the right fix.
**Trigger:** the next change to `IngestedEvent` or to the idempotency path.

### An attestation posted under a second run mutates the first run's decision and leaves no trace

**Source:** Phase 4 phase gate attempt-3 Tester finding T3-F5, `1e45516`.

An attestation posted under run B correctly mutates run A's decision — last-write-wins per §14,
which is the specified behaviour — but run B's Run Explorer page shows nothing at all. The
mutation is per spec; the missing trace is not. Touches the DoD preamble's "reconstruct what the
agent did", weakly: nothing is wrong, something is invisible.

**Do:** show attestations posted under a run on that run's page, even when the decision they
attest lives elsewhere.
**Trigger:** the first Run Explorer work in 5b or Phase 6.

### No test spans the seam between the SDK's `deliveryId` reuse and the server's replay skip

**Source:** Phase 4 phase gate attempt-3 Reviewer finding S-A1 (MEDIUM, non-blocking), `1e45516`.

`client.ts`'s `pendingDeliveryId` reuse is correct only because
`TelemetryRepository.incrementDroppedCount` skips the whole increment on a lost insert race, and
that skip is safe only because the client reuses the id. One invariant, two halves, no test that
can see both: `drop-reporting.spec.ts` uses a fake transport and never reaches a server;
`telemetry.integration.spec.ts` posts raw HTTP and never runs the SDK. Change the server to
credit a delta instead of skipping and every test stays green while the product double-counts.
The only end-to-end proof is a hand-run probe
(`.artifacts/evidence/4/phase-gate/repair-2/tester-rerun/p-sdk-4-rerun.log`), not a test.

The Reviewer named this the one coupling in `1e45516` that will hurt.

**Do:** one integration case that drives the built SDK against the real API through an
abandonment, or an explicit cross-package contract test.
**Trigger:** the next change to `incrementDroppedCount`'s replay guard or to `deliverBatch`'s
`deliveryId` lifecycle.

### The post-commit fold's "never throws" guarantee lives in the caller, not in the contract

**Source:** Phase 4 phase gate attempt-3 Reviewer findings S-A2 and S-A3 (LOW, non-blocking),
`1e45516`.

`telemetry.service.ts:671-688` wraps `incrementDroppedCount` in a per-run try/catch — the third
patch of one class (R1, R4, S1). `incrementDroppedCount` is still `Promise<void>` and says
nothing about who owns its failure, so a fourth post-commit step added after line 688 inherits
nothing and no test fails when it is added. The catch also does not classify: a transient
connection failure, a poisoned key and a future `TypeError` all produce one `warn`, while the
analogous path at line 635 classifies and logs at `error` — so a **permanent, never-re-derivable**
counter loss is logged one level below a merely _retryable_ persistence failure. The resulting
accepted-loss path was documented in `client.ts` and `telemetry.service.ts` but not here.

**Do:** log at `error`; consider moving containment into the repository method so the guarantee
is a property of the contract rather than of one caller; and record the fold-failure loss beside
the `pendingDeliveryId` trade in this file.
**Trigger:** the next post-commit step added to `TelemetryService.ingest`, or the first
production sighting of the WARN.

### The per-run drop-fold containment test passes for the wrong reason if run order flips

**Source:** Phase 4 phase gate attempt-3 Reviewer finding S-A4 (LOW, non-blocking), `1e45516`.

`telemetry.service.spec.ts:829-845` fails `run-a` and asserts `run-b` still folded. It pins
per-run rather than per-batch containment only because `referencedRunIds` happens to yield
`run-a` first; a batch-level `try` with the order reversed would pass it.

**Do:** fail the LAST run instead of the first, or add a third run.
**Trigger:** the next change to `telemetry.service.spec.ts`'s drop-fold suite.

### The `ToolCall` byte-count migration is applied by the integration suite but never exercised

**Source:** Phase 4 phase gate repair-1 re-review, non-blocking finding N2. **Re-dated at the
attempt-3 flush: its trigger fired inside `1e45516` and was not honoured** (Reviewer finding
Sc-2 — the trigger mechanism failing in its own designed moment).

`20260903120000_tool_call_bytes_nullable` drops `NOT NULL` on `ToolCall.inputBytes`/`outputBytes`.
`platform/api/test/telemetry.integration.spec.ts` runs `prisma migrate deploy`, so the migration
is proven to apply — but no integration test writes a `NULL` byte count. The only coverage is
`tool-call.repository.spec.ts`, against a mocked Prisma client, which cannot see a column
constraint. The one part of S3 that can fail in a deployed environment is the one part with no
real-database evidence.

**Do:** post one `tool_call.recorded` with `inputBytes`/`outputBytes` omitted in
`telemetry.integration.spec.ts` and read the row back as `null`, beside the existing
`inputBytes: 2_147_483_647` boundary case.
**Trigger:** re-dated 2026-09-03 to the _next_ change to
`platform/api/test/telemetry.integration.spec.ts`. A trigger that fires and is not honoured must
be re-dated or closed at the flush, never left to fire silently a second time.

### `transport.ts` says `deliveryId` rides "only alongside" `droppedSinceLastBatch`; the code sends them independently

**Source:** Phase 4 phase gate repair-1 re-review, non-blocking finding N3.

`platform/telemetry-sdk/src/transport.ts:48-56`'s serialization comment reads "`deliveryId` rides
beside it the same way, and only alongside it". The block beneath it uses two independent `if`s,
so a caller supplying `deliveryId` without `droppedSinceLastBatch` gets it serialized alone. True
as a description of what `Client` does, not of what this function does.

**Do:** reword to describe the client's usage, or make the serialization conditional on the pair.
**Trigger:** the next change to `platform/telemetry-sdk/src/transport.ts`.

### Superseded session handoffs sit unconsumed beside the live one

**Source:** Coordinator observation while writing the Phase 4 phase-gate handoff, 2026-09-03.

`.artifacts/handoffs/session/` holds several briefs; most are superseded and point at finished or
abandoned work, including a stale Phase 4 gate brief bound to `df25475`. `consumed/` exists and
is where a spent brief belongs.

Not currently harmful — the SessionStart hook picked the newest correctly. The hazard is that the
selection rule is undocumented: if it is ever anything but newest-wins, a fresh session resumes a
finished phase with full confidence and a plausible brief.

**Do:** move the superseded briefs to `consumed/`, and state the selection rule where a reader of
the `session-handoff` skill will find it.
**Trigger:** the next session-handoff write, or the first time a session resumes from a brief that
does not match `pnpm flow next`.

### Addressed 2026-09-03 — every batch paid for the drop-count replay guard, including zero-drop ones

**Source:** Phase 4 phase gate repair-1 re-review, non-blocking finding N1. Closed by `1e45516`
before this flush reached the ledger; recorded here rather than dropped, per the never-deleted
rule.

The guard opened a `$transaction` and inserted a synthetic `IngestedEvent` row for every batch,
including the universal zero report — write amplification on the highest-volume path, all to
make `+ 0` idempotent.

**Addressed 2026-09-03:** `platform/api/src/telemetry/telemetry.repository.ts:281-284` now
short-circuits on `amount === 0`, verbatim what the **Do:** asked for. Proved by the F5
integration case and by the live probe ending `ledger drop: rows = 0`
(`.artifacts/evidence/4/phase-gate/repair-2/tester-rerun/p-sdk-4-rerun.log`). Confirmed closed by
the attempt-3 Reviewer (finding Sc-1).

---

## Discovered building `p5.rec-persistence` (2026-09-04)

### The fingerprint UNIQUE constraint is never exercised against Postgres

**Source:** `p5.rec-persistence` Builder, commit `c7c0cf4`.

§21's "re-analysis with the same fingerprint does not insert a duplicate" is enforced by
`CREATE UNIQUE INDEX "Recommendation_fingerprint_key"` plus a single `upsert` keyed on that
column. Both halves are verified — the query shape against a Prisma double, the behaviour
against a fake implementing Prisma's documented `upsert` semantics
(`platform/api/src/recommendations/recommendations.repository.spec.ts`), and five mutants
killed (`.artifacts/evidence/5b/p5.rec-persistence/mutation-check.md`). Neither half touches
a database.

The property those tests cannot reach is the one the constraint exists for: TWO CONCURRENT
analysis runs on the same group. A fake `Map` has no concurrency, so an implementation that
dropped the `@unique` from the model would keep every unit test green and produce two rows
under a real race. The Phase 4 wave-5 Validator ran exactly this shape of probe for
`decision.upsert` (20 concurrent calls, `rowCount: 1`, no `P2002`) — the technique exists
and is on file at
`.artifacts/evidence/4/wave-5/validator/atomicity-probe.mts`.

**Do:** add a Testcontainers case under `platform/api/test/**` that fires N concurrent
`recordSighting` calls for one group and asserts exactly one row, and a second that dismisses
a row and re-sights it. `platform/api/test/**` is outside `p5.rec-persistence`'s
`allowed_paths`, which is why this is here rather than in that commit.
**Trigger:** `p5.analysis-endpoint`, which owns `platform/api/**` and is the first node that
can write there.

### `RecommendationsModule` is built, tested and unrouted

**Source:** `p5.rec-persistence` Builder, commit `c7c0cf4`.

`PATCH /v1/recommendations/:id/status` (§21) exists as a controller, is registered on
`RecommendationsModule`, and resolves through a real Nest container in
`recommendations.module.spec.ts`. It serves no HTTP, because `AppModule` does not import the
module and `platform/api/src/app.module.ts` is outside this lane's `allowed_paths`.

This is not a defect and not a gap in the packet — §21's endpoint is this packet's
deliverable, the wiring is the next one's — but it is invisible from the outside, and a
reader who curls the route will get a 404 from the router rather than from the handler.

**Do:** import `RecommendationsModule` in `AppModule` alongside the analysis endpoint.
**Trigger:** `p5.analysis-endpoint`.

### `sourceWatermark` still has no producer

**Source:** `.artifacts/framing/phase-5b-recon.md` D3, restated after building the contract.

§21 requires the field persisted and the column is NOT NULL, so every caller must supply one.
The contract defines it as the analysis window's UPPER BOUND — the newest source instant the
run included — because §22's analysis is a full recomputation from the beginning of history
and the lower bound therefore never varies (`SourceWatermarkSchema`,
`platform/shared/schema/recommendation.ts`).

Nothing in `platform/analysis-engine/**` computes it. The engine consumes
`DecisionRecord[]` and its records carry no ingest instant at all, so the value has to come
from whatever reads the rows — which is the analysis endpoint, not the engine.

**Do:** derive it at the read edge as `MAX(Decision.createdAt)` over the rows fed to the
aggregation, taken from the same query, not from a second one. If the two ends ever need to
differ (incremental analysis), that is a contract change to `SourceWatermarkSchema`, not a
field to overload.
**Trigger:** `p5.analysis-endpoint`.

### The recommendation fingerprint's input set is a documented assumption, not a decision record

**Source:** `p5.rec-persistence` Builder, commit `c7c0cf4`; `.artifacts/framing/phase-5b-recon.md`
D2 asked for a decision record and `docs/decisions/**` is outside this lane's `allowed_paths`.

§21 states only the negative constraint. The input set taken —
`analyzerId`, `analyzerVersion`, and §18's four-member `GroupKey` — is argued at length in the
header of `platform/api/src/recommendations/fingerprint.ts`, including why `configSnapshot`
and `contextKey` are excluded and what reversing it costs (existing rows keep their old
fingerprints; the next analysis inserts new ones beside them; no migration is owed).

A file header is where an implementer looks and a decision record is where a reviewer looks.
The reasoning should be in both.

**Do:** promote the `fingerprint.ts` header into `docs/decisions/` if it survives review
unchanged, or record the amendment there if it does not.
**Trigger:** the `p5.rec-persistence` per-node review, whose change class is `contract`.

**Trigger fired 2026-09-04 at the 5b wave gate.** The `contract`-class review ran and the
Reviewer's verdict on the substance is that the `fingerprint.ts:8-61` reasoning **survives
unchanged** — the input set is the reading §21's own update rule forces, both exclusions are
argued, and the reversal cost is stated correctly. So the first branch of the **Do:** applies:
promote it verbatim, no amendment owed. Reviewer has no `Write` tool and does not author ADRs;
the builder's handoff assigned this to "the `p5.rec-persistence` reviewer"
(`.artifacts/handoffs/5-p5.rec-persistence-builder.json:120`), which is not a role that can hold
it. **Re-owned to:** whoever next holds `docs/decisions/**` — the Coordinator, or
`p5.analysis-endpoint`.

---

## Flushed at the 5b wave gate (2026-09-04)

Findings from the `p5.rec-persistence` wave-gate cadence (Reviewer, Validator, Watchdog over
`git diff cf937c4..HEAD`) that are **not** `this-node`. The `this-node` findings are not here —
they held the gate RED and went back to the lane. Reports:
`.artifacts/evidence/5b/wave-gate/{reviewer,validator,watchdog}-report.md`.

### `pnpm typecheck` resolves `@lengentic/shared` through a `dist` it never rebuilds

**Source:** 5b wave-gate Reviewer, finding A-2 (`plan`), `package.json:23`.

`"typecheck": "pnpm --filter @lengentic/database build && tsc --noEmit && pnpm -r typecheck"`
force-rebuilds `@lengentic/database` and nothing else. `@lengentic/api` has no `paths` mapping
(`tsconfig.base.json` declares none), so it typechecks against `platform/shared/dist/*.d.ts`
through the workspace link. `pnpm build` does rebuild shared — but it runs _after_ `typecheck`
and `test` inside `pnpm gates`.

Both directions are live. The Reviewer hit the stale-**restrictive** direction three times in one
session: `dist` carried `decisionType: z.ZodOptional<z.ZodString>` while the committed source had
`decisionType: NameSchema`, and `pnpm gates` returned `EXIT=1` / `EXIT=2` on a clean tree until
`pnpm --filter @lengentic/shared build` cleared it. The stale-**permissive** direction is the one
that matters: `platform/api/src/**` typechecking and testing green against a wire contract that no
longer exists in `platform/shared/schema/**` is a green that lies, and `p5.rec-persistence` is the
first node to put new shared types on `platform/api/**`'s compile path.

`BACKLOG.md:1760` records the `@lengentic/database` analogue. This is the `@lengentic/shared` one,
and it is newly load-bearing.

**Do:** force-rebuild `@lengentic/shared` in `typecheck` and `test` the way `@lengentic/database`
already is, or add a `paths` mapping in `tsconfig.base.json` so source is resolved directly and
`dist` staleness cannot decide a gate. The second is the reversible one and removes the class of
bug rather than one instance.
**Trigger:** the next node that touches `platform/shared/schema/**` — `p5.analysis-endpoint` is
the first that will.

### A group that flips CANDIDATE → SUPPRESSED on re-analysis leaves a stale `OPEN` row

**Source:** 5b wave-gate Validator, `plan` finding.

§21, §22 and the 5b Definition of Done all say what happens when a CANDIDATE is re-analysed
(`upsert`, update the evidence, never touch `status`) and none of them says what happens when the
same group stops being a CANDIDATE. Today: nothing. `recordSighting` is only called for CANDIDATE
groups, so the previously persisted row keeps `status = OPEN` with its old evidence and an old
`lastSeenAt`, forever, and the response's `evaluatedGroups` entry carries
`verdict: "SUPPRESSED"` with `recommendationId: null` — no wire signal ties the two together.

A recommendation that the data no longer supports, still rendered as OPEN, is the overclaim §19
and `CLAUDE.md` ## Product claims exist to prevent. Not a defect in `p5.rec-persistence`: it
implemented every clause it was given, and the clause that would decide this was never written.

**Do:** settle it before the endpoint computes anything — the candidates are (a) leave it and let
staleness be readable from `lastSeenAt`, (b) return `recommendationId` on SUPPRESSED groups too so
the row and the refusal are linked, (c) a third status. (b) is additive to the wire and the
cheapest to reverse.
**Trigger:** `p5.analysis-endpoint`, which is the first node that can produce a re-analysis at all.

### §21's `Note` block and suggested action have no home in the wire contract

**Source:** 5b wave-gate Reviewer, finding B-4 (`p5.recs-ui`).

§21: "The `Note` block is not boilerplate. It is the difference between a recommendation and an
overclaim." `RecommendationSchema` carries no field for it and none for the suggested action —
a faithful reading, since §21 lists both under required OUTPUT SHAPE (rendering) rather than under
persisted fields, and the Reviewer did not fault the contract for it.

The consequence is that the renderer becomes the only artifact that can keep the promise. UI copy
that no test asserts on is UI copy a later refactor drops.

**Do:** test `p5.recs-ui` on the Note block and the escape hatch directly — the rendered
recommendation must carry the counterevidence and the "default, not replacement" framing, and that
assertion must fail if the copy is removed.
**Trigger:** `p5.recs-ui`.

### `BACKLOG.md` is in no node's `allowed_paths`, and the split-commit workaround is ungated

**Source:** 5b wave-gate Reviewer, finding B-3 (`plan`); Watchdog, sole out-of-path hit.

`CLAUDE.md` requires every lane to record discovered-but-out-of-scope work in `BACKLOG.md`, and
`BACKLOG.md` appears in neither `allowed_paths` nor `forbidden_paths` for any node. Lanes resolve
the tension by splitting the commit — code in one, `BACKLOG.md` alone in the next (`c7c0cf4` /
`9d9278a`, and `cf937c4` before it). That is prevailing practice, not an evasion.

But `pnpm lanes check <id>` gates the working tree, so at `HEAD` it reports "no changed files
against HEAD — nothing to gate" and neither commit was gated at the fixed point; re-running it with
`--base cf937c4` exits 1 with `BACKLOG.md` as the sole hit. The convention is therefore enforced by
nobody and flagged by the one tool that looks.

**Do:** either add `BACKLOG.md` to every node's `allowed_paths` in `scripts/oracle/graph.json`, or
give `lanes check` an explicit always-allowed list so the rule and the tool agree. Prefer the
second — one place, not one per node.
**Trigger:** the next edit to `scripts/oracle/graph.json` or `scripts/lanes.ts`.

### `dominancePercentage` holds a fraction

**Source:** 5b wave-gate Reviewer, finding A-5 (`plan`, nit).
`platform/shared/schema/recommendation.ts:176-177` — `z.number().min(0).max(1)`, compared against
`dominanceThreshold`, also `0..1`. Internally consistent, consistent with
`platform/analysis-engine/src/types.ts:97`, and inherited verbatim from §19's field name, whose
default reads "90%". A renderer that multiplies by 100 twice, or not at all, is the failure mode.

**Do:** rename to `dominanceFraction` across §19, the engine and the wire, or leave it and pin the
unit in the schema comment. Renaming is a plan change, not a lane decision.
**Trigger:** whoever next amends §19, or `p5.recs-ui` if it renders the number.

## Flushed at the 5b wave gate, attempt 2 (2026-09-04)

Findings from the second `p5.rec-persistence` gate cadence — Reviewer, Validator and Watchdog over
the same combined diff `git diff cf937c4..HEAD`, now including the repair commit `eb6a835`. All
three returned **zero blocking findings**, so the gate advanced and these were recorded rather than
sent back to the lane. Reports:
`.artifacts/evidence/5b/wave-gate/attempt-2/{reviewer,validator,watchdog}-report.md`.

Three of them are tagged `this-node`. The node is DONE and its lane is closed; each is a real
defect that no Definition-of-Done line depends on, and every trigger below fires inside the very
next wave, which is where the code that would suffer gets written.

### §19 states two verdict rules that stop agreeing once `NOT_APPLICABLE` exists

**Source:** 5b wave-gate attempt 2, Reviewer R-1 (`this-node`) and R-6 (`plan`), Validator
confirming independently. `MVP_PLAN_V3.md` §19; `platform/analysis-engine/src/gate-contract.ts:43`;
`platform/shared/schema/recommendation.ts:326-369`.

§19 line 1 says "All gates must pass." §19's Reporting rule says "Verdict is `SUPPRESSED` if any
gate fails." A `NOT_APPLICABLE` gate did neither, and §19 never says which line governs it.

The codebase has already picked, twice, in opposite directions. `gate-contract.ts:43` states in
prose: "`'CANDIDATE'` iff every status is `'PASS'`. `'NOT_APPLICABLE'` is not `'PASS'`."
`evaluateGates` (`gates.ts:97-101`) implements `verdict = failedGates.length === 0 ? 'CANDIDATE' :
'SUPPRESSED'` — FAIL-only, so an unmeasured gate does not block. 5b's wire contract inherited the
implementation's reading and now **pins** it: `EvaluatedGroupSchema`'s refinement derives the
verdict from `FAIL` alone, and `recommendation.spec.ts:477-479` asserts that a group with G4
`NOT_APPLICABLE` parses as a CANDIDATE.

Why it matters: G4 is `NOT_APPLICABLE` exactly when `dominantOptionAttestedSuccessRate` is null
(`gates.ts:59-64`), so the divergent state is a deterministic candidate emitted with **no attested
success rate for the option it recommends** — the claim `CLAUDE.md` `## Product claims` exists to
protect. It is unreachable at §19's defaults (G4 N/A forces `outcomeCoverage <= 1 -
dominancePercentage`, and `0.9 + 0.8 > 1` means a G3 PASS implies a G5 FAIL) and reachable the
moment `dominanceThreshold + coverageThreshold <= 1`, which §19 permits because every threshold is
configurable. No 5a fixture discriminates: D11 carries G4 `NOT_APPLICABLE` **and** G5 FAIL
together, so it is SUPPRESSED under either reading.

**Do:** settle in §19 or an ADR whether an unmeasured G4 may produce a CANDIDATE. Until it is
settled, correct `gate-contract.ts:43`'s comment to describe the FAIL-only rule it no longer
describes — a stale invariant comment is the pattern R-2 below flags as the worse one, and the
comment is the cheaper half.
**Trigger:** whoever next amends §19 or touches `platform/analysis-engine/src/gate-contract.ts`;
at the latest, `p5.analysis-endpoint`, which writes the mapper that produces these verdicts.

### The recommendation repository validates its JSON columns on the way out, not on the way in

**Source:** 5b wave-gate attempt 2, Reviewer R-2 (`this-node`, MEDIUM), reproduced by the Validator
against the real repository. `platform/api/src/recommendations/recommendations.repository.ts:33`,
`:108-186`.

`parseColumn`'s comment asserts "the three JSON columns … are written only from values that already
satisfied their wire schema, so the failure branch is unreachable through the supported path." That
is no longer true. `RecommendationSighting.evidence` is `z.infer<typeof
RecommendationEvidenceSchema>`, and `z.infer` erases `.length(5)` and the G1..G5 order refinement —
so `gates: []` typechecks, goes through `toJsonInput` with **no parse**, and is committed. Only the
read-back throws, `Recommendation <id> has an unreadable evidence column`, from the same call.

Validator probe (`platform/api/src/recommendations/r2-scratch.spec.ts`, written, run and deleted):
`upsert` was called once with `create.evidence` deep-equal to the invalid value, and
`recordSighting` rejected only afterward. The bad row is committed before the throw. Secondary case
of the same asymmetry: `statusNote` crosses the persistence edge at `:87` unparsed, into a `TEXT`
column that is unbounded where the wire caps at `MAX_STATUS_NOTE_LENGTH`.

Not urgent because the only producer does not exist yet, and the next successful sighting on the
same fingerprint upserts over the bad row, so the state self-heals rather than poisoning.

**Do:** parse before the write — `RecommendationEvidenceSchema.parse(sighting.evidence)`, and the
same for `counterexamples` and `configSnapshot` — so the wire schema is enforced at the persistence
edge in both directions rather than only on read.
**Trigger:** `p5.analysis-endpoint`, the first real caller of `recordSighting`.

### The contract's required-ness sweep is top-level only, and two nested schemas escape it

**Source:** 5b wave-gate attempt 2, Reviewer R-3 (`this-node`, LOW); Validator mutants M17 and M18
both SURVIVED. `platform/shared/test/contract/recommendation.spec.ts:361-377`.

`expectEveryFieldRequired` was added by the repair precisely because two `.optional()` mutants had
survived the whole suite. It iterates `Object.keys(valid)` with no recursion, and is applied to
seven top-level schemas. `OptionCountSchema` and `ContextConcentrationSchema` are never passed to
it and appear nowhere else in the spec by name.

Verbatim: with `OptionCountSchema.share` made `.optional()`, `Test Files 7 passed (7); Tests 144
passed (144)`. With `ContextConcentrationSchema.count` made `.optional()`, the same. That is the
identical mutant shape as M8/M9, which the sweep does catch.

**Do:** pass `OptionCountSchema` and `ContextConcentrationSchema` to the sweep, or make the sweep
recurse into nested object schemas — the second removes the class rather than two instances.
**Trigger:** the next change to `platform/shared/schema/recommendation.ts` or its contract spec.

### The recommendation mapper's defensive-copy rationale is not applied to its deepest mutable field

**Source:** 5b wave-gate attempt 2, Reviewer R-4 (`this-node`, LOW).
`platform/api/src/recommendations/recommendations.service.ts:66`, `:80`.

The comment explains that `counterexamples` is copied into a fresh array because the wire's mutable
array would otherwise be the record's own. But `evidence: record.evidence` hands the record's own
object straight through, carrying three mutable arrays (`optionDistribution`,
`minorityContextConcentration`, `gates`); `groupKey` and `configSnapshot` are spread, `evidence` is
not. Harmless today — each record is built fresh from a parse per call — but either the copy or the
comment is wrong, and the `counterexamples` copy is in fact forced by the `readonly` type rather
than by aliasing.

**Do:** either copy `evidence` the same way, or rewrite the comment to say what actually forces the
copy.
**Trigger:** the next change to `recommendations.service.ts`, or the first consumer that holds a
response object across calls.

### The frozen recommendation contract imposes three constraints on a mapper that does not exist yet

**Source:** 5b wave-gate attempt 2, Reviewer R-5 (`p5.analysis-endpoint`, INFO).
`platform/shared/schema/recommendation.ts:122`, `:312-370`.

Not a defect — a constraint discovered at parse time on a path nothing exercises today, recorded so
the next lane meets it in its own tests rather than in a demo. §22 asks for an explicit
engine-to-wire mapper "written out, not inferred, so a change on either side fails a typecheck
rather than a demo"; these are the three things it must now do:

1. The engine's `Counterexample.outcome` is `Outcome` (`SUCCESS | FAILURE | UNKNOWN`); the wire is
   the strict subset `SUCCESS | FAILURE`. Assigning one to the other is a **type error at the
   mapper**, to be resolved by narrowing, never by a cast.
2. Emit exactly five gate results, in `GATE_IDS` order — `GateResultsSchema` rejects anything else.
3. Derive `failedGates` from those results rather than copying the engine's field; the
   `EvaluatedGroupSchema` refinement re-derives it on every parse.

**Do:** nothing now. This is `p5.analysis-endpoint`'s acceptance criteria, written down early.
**Trigger:** `p5.analysis-endpoint` dispatch.

## Discovered while building `p5.recs-ui` (2026-09-04)

### `GET /v1/recommendations` has no frozen envelope in the wire contract

**Source:** `p5.recs-ui` dispatch. `platform/shared/schema/recommendation.ts` exports
`RECOMMENDATIONS_PATH` but no list-response schema, and
`platform/api/src/recommendations/recommendations.controller.ts:16` records why: §21 specifies only
`PATCH /v1/recommendations/:id/status`, so `p5.rec-persistence` deliberately did not write a GET.

The Dashboard needs the list — §21's `evidence` and `counterexamples` exist nowhere else, and §22's
analysis response carries gates only. `platform/dashboard/src/lib/recommendations-api.ts` therefore
reads the array in **both** shapes a producer could plausibly send (bare, or under a
`recommendations` key like `RunListViewSchema`'s `runs`) and validates the elements against the
frozen `RecommendationSchema`. `platform/shared/**` is outside that packet's `allowed_paths`, so it
could not freeze one itself.

**Do:** add `RecommendationListViewSchema` to `platform/shared/schema/recommendation.ts`, have
whichever lane owns the GET return it, and delete the envelope tolerance in `unwrapList`.
**Trigger:** the lane that implements `GET /v1/recommendations`; at the latest, the 5b wave-2 gate
where the live connection is proven.

### The Analyze action is a GET that has a side effect

**Source:** `p5.recs-ui` dispatch. `platform/dashboard/src/app/recommendations/page.tsx` triggers
`POST /v1/analysis/run` from a `<form method="get">` navigation to `?analyze=1`, because §22's
SUPPRESSED groups exist **only** in the analysis response — they are never persisted — so the page
that renders §25 beat 6 has to be the one holding that response. A client component would hold it in
React state, but the dashboard has no DOM testing library and `package.json` was outside the
packet's `allowed_paths`, so the trigger itself would have gone untested.

Bounded today by §21 (re-analysis with the same fingerprint updates rather than inserts) and §22 (a
suppressed group is never written), so re-running converges rather than accumulating.

**Do:** move the trigger to a client component with an in-flight state and a real POST, once the
dashboard has a way to test a mounted component.
**Trigger:** the first dashboard packet that adds a DOM testing library, or any interactive control
on this page (the obvious next one is DISMISS, below).

### The Dashboard cannot dismiss a recommendation

**Source:** `p5.recs-ui` dispatch. §21 specifies `PATCH /v1/recommendations/:id/status` and
`p5.rec-persistence` implemented it, but nothing in the 5b Definition of Done asks the Dashboard to
call it, so the page renders `status` as a badge and offers no control. A DISMISS button needs the
same client-side machinery the Analyze action above is waiting on.

**Do:** add a DISMISS / re-open control with its optional note.
**Trigger:** together with the client-side Analyze action.

### `requestJson` now exists twice under `platform/dashboard/src/lib`

**Source:** `p5.recs-ui` dispatch. `runs-api.ts` and `recommendations-api.ts` each carry a private
`requestJson` + `describe` pair that differ only in the HTTP method and the timeout. Not extracted
during the packet: `runs-api.ts` belongs to `p4.run-explorer` and refactoring across it is outside
this packet's blast radius (ENGINEERING_STANDARDS REFAC-3). This is now DESIGN-1's second real
variation, so the abstraction is earned.

**Do:** fold both into one `platform/dashboard/src/lib/api-request.ts`, with the failure union and
the issue-message formatter.
**Trigger:** the next change to either reader.

## Flushed at the 5b wave gate, repair attempt 1 (2026-09-04)

Reviewer and Validator over `f8c7e94..23b110d`; repair `a4589a6` closed every `this-node`
finding (12/12 mutants caught, `pnpm gates` exit 0, 16/16 integration against real Postgres).
Reports: `.artifacts/evidence/5b/wave-gate-{reviewer,validator}.md`,
`.artifacts/evidence/5b/repair1-mutants/summary.json`. The two entries above this section came
from `.artifacts/backlog/pending.md` and are already written; what follows is the rest.

### `kill-mid-run.integration.spec.ts` flakes under full-suite load on win32

**Source:** 5b wave-gate repair attempt 1. `pnpm --filter @lengentic/api test:integration` gave
`Test Files 1 failed | 6 passed (7)` on the first run and `7 passed (7) / 80 passed (80)` on the
second, same clean tree `a4589a6`. Verbatim:
`AssertionError: host exit was not a forced termination: {"code":0,"signal":null}: expected +0 not to be +0`
— the spawned host process exited cleanly before the SIGKILL landed.

Ruled **non-blocking for the 5b wave gate** by the Coordinator: the spec imports only
`src/prisma`, `src/common` and `@lengentic/shared/read`, none of which `a4589a6` touches, and it
passes 2/2 in isolation. The attribution rests on the import graph and the isolation pass, not
on the second green — a second green does not erase a first red.

It is still a real defect and it is nobody's. `pnpm lanes handoff` refuses any `DONE` whose
reruns disagree, so **this will block every future lane handoff that runs the full integration
suite.** The repair Builder correctly declined to delete the observed failure from its
`validation.results` to obtain a green checker.

**Do:** own the race — the kill must be ordered against the host's readiness signal rather than
against wall-clock. **Trigger:** the next lane handoff refused by `pnpm lanes handoff` on
disagreeing reruns, or the next full integration run in CI.

### `RecommendationListViewSchema` is a wire contract written during a repair

**Source:** 5b wave-gate repair attempt 1, Builder `risks[1]`. `GET /v1/recommendations` and its
frozen envelope were built under Coordinator authorization outside any lane (precedent
`ab453de`), because no graph node owns the route and the wave gate could not go GREEN without
it. The envelope is additive and mirrors `RunListViewSchema`, and `BACKLOG.md:4457` had already
asked for one — but the pagination shape (`limit`/`offset`/`hasMore`, 50 default / 200 max,
reject rather than clamp) is transcribed from API-4 and the runs precedent, **not** from a plan
line, and no Reviewer has looked at the envelope choice.

Reversible in the safe direction: narrowing the contract later is safe, adding pagination later
would have broken consumers. **Do:** put the envelope in front of Reviewer.
**Trigger:** the Phase 5 phase gate — this is the first thing Reviewer should read.

### The work in `a4589a6` belongs to no graph node

**Source:** 5b wave-gate repair attempt 1, Builder `risks[0]`. The commit spans
`platform/shared/**`, `platform/api/src/recommendations/**`, `platform/api/src/analysis/**`,
`platform/api/test/**` and `platform/dashboard/**` — at least three nodes' `allowed_paths`, and
`p5.analysis-endpoint` lists `platform/api/src/recommendations/**` as _forbidden_. So neither
`pnpm lanes check` nor the ownership half of `pnpm lanes handoff` can be satisfied by any honest
`task_id`. Widening a lane is never the answer and none was widened; the work was taken outside
the lane system instead.

**Do:** decide whether coordinator-owned repair commits need a representation in
`scripts/oracle/graph.json`, or whether the lane checkers should recognise a coordinator scope.
Second occurrence of the same shape (`ab453de` was the first). **Trigger:** the third one.

## Discovered at the Phase 5 (segment 5b) phase gate (2026-09-06)

Flushed from `.artifacts/backlog/pending.md` plus the Reviewer's non-blocking findings at `350730a`
(`.artifacts/evidence/5b/phase-gate/reviewer-1414c34.md`). None blocks the gate; each carries its
trigger. Reviewer tags in parentheses name the owning node, not `this-node`.

### `toRecommendation` copies three fields defensively and passes `evidence` by reference (S4)

**Source:** 5b phase-gate review, Standards axis.
`platform/api/src/recommendations/recommendations.service.ts:94-112` copies `groupKey`,
`configSnapshot` and `counterexamples` into fresh objects, with a doc comment explaining that the
record types them `readonly` and the wire's mutable shape would otherwise alias the record's own.
`evidence` — the largest nested structure, and `readonly` on `RecommendationRecord` exactly like
the others — is assigned straight across. Harmless today: the record is freshly built from a row
on every call. It is an inconsistency a reader has to explain, and the stated rule does not match
what the code does.

**Do:** copy `evidence` too, or narrow the comment to say why the three copied are the ones that
need it. **Trigger:** next change to `recommendations.service.ts`.

### No index serves the recommendation list's `orderBy` (S5)

**Source:** 5b phase-gate review, Standards axis. `platform/database/prisma/schema.prisma`
declares `@@index([status, lastSeenAt])` and `@@index([workflowName, workflowVersion])`. The only
ordered query, `recommendations.repository.ts:128` (`firstSeenAt desc, id desc`), is served by
neither, and no query in the diff uses either. Deliberately not a defect: PERF-1 forbids
speculative optimization and the MVP's row count makes it invisible. Recorded so the mismatch is a
decision someone made.

**Do:** when it matters, `@@index([firstSeenAt, id])` and drop whichever existing index still has
no reader. **Trigger:** first slow recommendation list read, or the next `Recommendation`
migration.

### `listDecisionsForAnalysis` builds an unbounded `IN` list (S6)

**Source:** 5b phase-gate review, Standards axis.
`platform/api/src/analysis/analysis.repository.ts:150-161` collects every distinct `runId` from
every `Decision` row and passes it as `where: { id: { in: runIds } }`. Postgres binds each element
as a parameter; past roughly 65k distinct runs the statement fails outright rather than degrading.
§22 mandates full recomputation with no incremental job, so reading everything is the design; the
`IN` list is the part with a hard ceiling rather than a slope.

**Do:** drop the `IN` and read the `Run` projection unfiltered, or chunk the id list.
**Trigger:** before Phase 7 E2E runs analysis over a corpus larger than a demo dataset.

### Two list-read envelopes live in two different subtrees of `platform/shared` (S7)

**Source:** 5b phase-gate review, Standards axis. `RunListViewSchema` is in
`platform/shared/read/run-view.ts` (the `./read` subpath); `RecommendationListViewSchema` is in
`platform/shared/schema/recommendation.ts` (root entry). Same four-field envelope, same two
pagination constants. 5b's placement matches `CLAUDE.md` `## Types` and the 5b DoD line naming
`schema/recommendation.ts`; `read/` is the pre-existing deviation, out of this diff's blast radius
(REFAC-3/REFAC-4).

**Do:** decide whether `read/` folds into `schema/` or is a documented second home for read
models; settle together with the open "`RunSummary` still lives in the API" item above.
**Trigger:** the next read model added to `platform/shared`.

### `pnpm gates` runs `test` before `build`, over a gitignored `dist` (E1-followup)

**Source:** 5b phase-gate, Reviewer E1 root cause. `pnpm gates` is `lint && format:check &&
typecheck && test && build && …`. `platform/dashboard` and `platform/api` resolve
`@lengentic/shared` through `platform/shared/dist/`, gitignored build output, so the suites that
validate the wire contract read whatever `dist` is on disk and the `build` that would refresh it
runs afterwards. Pre-existing; 5b is the first phase whose dashboard suite asserts on schemas
added in the same commit range, which made it visible — one `pnpm gates` run failed on a 5b DoD
assertion and never reproduced in 12 further runs. Also why the three concurrent gate agents at
`fb05e59` saw each other's mutants.

**Do:** move `build` ahead of `test` in the `gates` script, or give the consuming packages a
source-resolution alias in their vitest configs. **Trigger:** next time a gate result cannot be
reproduced.

### The only signal that a row was destroyed is discarded (R2, `p6.scenario1`)

**Source:** Reviewer at `1414c34`. `WithdrawalResult`
(`platform/api/src/recommendations/recommendation-record.ts:50-68`) justifies three values over a
void with "a caller that could not tell them apart could not report either" — and no caller
reports either: `analysis.service.ts:128-131` awaits `withdrawOnSuppression` and drops the value;
nothing in `analysis/**` or `recommendations/**` touches a logger. An irreversible `deleteMany`
of product data leaves no trace in the response, a log or a read return value. DESIGN-1 unpaid;
the rationale describes a consumer that does not exist. No-logging matches the subtree's
prevailing style (DESIGN-7), so not a defect.

**Do:** either consume the result (a `structured-logging` record with the group key and
`WithdrawalResult`) or collapse it to void. **Trigger:** the first node that reports or logs
analysis-run outcomes, or the next change to `AnalysisService.run`.

### `EvaluatedGroupSchema` states a biconditional in prose its own `superRefine` encodes for three neighbours (R3, `p5.analysis-endpoint`)

**Source:** Reviewer at `1414c34`. `platform/shared/schema/recommendation.ts:389` documents "The
null case implies G4 is NOT_APPLICABLE"; `gates.ts:57-64` makes it an iff. The `superRefine` at
`:407-451` re-derives `failedGates`, the verdict and the CANDIDATE / `recommendationId`
biconditional from `gates`, but leaves `dominantOptionAttestedSuccessRate` unconstrained against
G4's status. Not a defect today — `toEvaluatedGroup` copies from the same aggregate G4 reads.

**Do:** add the fourth `superRefine` clause. **Trigger:** the next producer of `EvaluatedGroup`,
or the next change to `gates.ts` G4.

### `withdrawOnSuppression`'s two statements are not one transaction, and the comment reads as if they were (R4, `p6.scenario1`)

**Source:** Reviewer at `1414c34`. `recommendations.repository.ts:262-284`. The doc comment claims
"the updateMany that follows can only reach a row the delete deliberately left behind" — true
absent concurrency. A `PATCH /v1/recommendations/:id/status` landing between the two statements
lets the `updateMany` refresh a row that is no longer DISMISSED, and the call returns
KEPT_DISMISSED for a row that is now OPEN. Narrow window, strictly better than pre-repair, evidence
still correct — not blocking. The overstated comment is the part worth fixing.

**Do:** wrap in `$transaction` or narrow the comment. **Trigger:** next change to
`withdrawOnSuppression`, or the first concurrent-analysis requirement.

### ADR 0015's stated write cost is wrong by 2x on the common path (R5, `p6.scenario1`)

**Source:** Reviewer at `1414c34`.
`docs/decisions/0015-suppression-withdraws-the-row-dismissed-survives.md:108-111` says one
`deleteMany` per suppressed group plus one `updateMany` only where a row survived; "on an empty
table that is one no-op statement per group per run". The code returns early only when
`deleted.count > 0`, so the `updateMany` also runs on every ABSENT case — the case the ADR itself
calls ordinary. Two statements per suppressed group per run, not one.

**Do:** correct the ADR's cost paragraph, or add the early return the ADR describes.
**Trigger:** the first time analysis-run write volume is measured.

### Gitignoring `platform/dashboard/CLAUDE.md` removes the audit trail, not the injection (R6, `p6.scenario1`)

**Source:** Reviewer at `1414c34`; the tester's T6 at `fb05e59` is the observation it rests on
(`next dev` writes `AGENTS.md` and `CLAUDE.md` into `platform/dashboard/`).
`platform/dashboard/.gitignore:6-15` states the rationale correctly — a build tool writing one is
injecting instructions nobody reviewed — but ignoring the file does not stop Claude Code from
loading a directory-scoped `CLAUDE.md`; it only guarantees nobody sees it in a diff. Neither file
is in the tree now.

**Do:** a dev-script removal, or a `check:integrity`-style assertion that the file is absent.
**Trigger:** the next Next.js major upgrade, or the first time `next dev` is part of a scripted
workflow.

### `SuggestedAction`'s gates-not-status guard is not bound by any test (R7, `p6.scenario1`)

**Source:** Reviewer's certifying pass at `350730a` (`reviewer-1414c34.md:405-559`). The repair's
commit message and `recommendation-card.tsx:181-184` make the choice of
`evidence.gates.some(g => g.status === 'FAIL')` over `recommendation.status` the point of the fix.
Nothing goes red if it is reversed: `hasFailingGate={recommendation.status !== 'OPEN'}` passes all
three new tests and the rest of the suite, because the only DISMISSED fixture carries a FAIL and
the only all-PASS fixture is OPEN. The shipped card is correct in every state reachable today
(the reviewer's four-row table); this is a missing negative, not a defect. The discriminating
fixture is a one-line spread — `DISMISSED_TOMBSTONE` with `evidence.gates` replaced by an all-PASS
set — asserted to still contain "Consider a deterministic default of".

**Do:** add that fixture and assertion. **Trigger:** the next change to `SuggestedAction`'s
guard, or the first phase that persists a non-DISMISSED row carrying a failing gate.

### §20.2's analyzer is reachable by nothing the Playground emits (SC2, `p6.scenario2`)

**Source:** Reviewer Scope axis, both passes. `recommendation.ts:94-100` states the DESIGN-1
reasoning in place: a second `RECOMMENDATION_CATEGORIES` member waits for the second real
producer. Recorded here so the phase-6 scenario that exercises Repeated Failed Action knows the
category, the card and the fixture all still need a live path. Pairs with validator F-1 (§20.2's
same-key-success case survives mutation, one fixture short) — the 5b tester at `350730a` was asked
whether that case is reachable live; read `.artifacts/evidence/5b/phase-gate/tester-350730a.md`
before closing either.

**Trigger:** `p6.scenario2`.

### `pnpm flow record` stores the symbolic ref, not the commit

**Source:** Coordinator, preparing `pnpm flow record phase --segment 5b` at the 5b phase gate.
`scripts/flow.ts:555-561` reads `.git/HEAD` verbatim, so on a branch every gate record's `head`
is `"ref: refs/heads/main"` (see any file in `.artifacts/gates/`). A gate record is "a pointer to
proof" (`flow.ts:24-25`), and the one field that would pin the proof to a tree is unusable: the
5b wave records cannot say which commit they gated. Detached HEAD is the only case that works.
Not blocking — `flow next` never reads `head`.

**Do:** resolve the ref (`git rev-parse HEAD`, or follow the `ref:` line into `.git/refs/…` /
`packed-refs`) and store the sha; consider also recording it in the checkpoint entry.
**Trigger:** the next change to `scripts/flow.ts`, or the first time a gate record has to be
matched to a commit.

### Decisions whose `run.started` never arrives vanish from analysis, counted in neither exclusion (T3)

**Source:** 5b phase-gate tester at `350730a`, FINDING T3
(`.artifacts/evidence/5b/phase-gate/tester-350730a.md`; probe output
`tester-350730a/out/p06-grid.txt`). Not 5b's: pre-existing in `platform/api/src/telemetry`
(`p4.entity-ingest`) and `platform/api/src/analysis` (`p5.analysis-endpoint`). 85
`decision.recorded` events posted for a `runId` with no `run.started` are accepted (rejected 0),
persist as `Decision` rows with no `Run` row, and the analysis run returns `evaluatedGroups: []`
for those decision types. They are not STALE and their `contextKey` is non-null, so
`evidence.excluded.staleRun` and `.missingContextKey` (MVP_PLAN_V3.md:940, section 18) both read 0
while the decisions are silently absent. A late `run.started` makes them visible; the loss is
permanent only when it never arrives.

**Do:** either count the orphan case as a third exclusion on the wire, or reject orphan decisions
at ingest with a drop reason. **Trigger:** the first analysis over Playground data where a run
crashes before its `run.started` flushes, or the next change to `listDecisionsForAnalysis`.

### Six 5b follow-ups are tagged to `p6.scenario1`, a node the plan retired (T4)

**Source:** 5b phase-gate tester at `350730a`, FINDING T4. R2, R4, R5, R6, R7 and SC4 above
carry `p6.scenario1` as owner; MVP_PLAN_V3.md:2350 retired it on 2026-09-03 and it is not one of
`scripts/oracle/graph.json`'s 58 nodes. Their Trigger lines still fire, so nothing is lost, but
no dispatch will ever pick them up by tag. Read `p6.scenario1` in this section as: the next
packet whose `allowed_paths` cover the cited file — `platform/dashboard/**` follow-ups (R6, R7)
fall to `p7.e2e` / `p7.docker-smoke`; `platform/api/src/recommendations/**` follow-ups (R2, R4)
and the ADR text (R5) to whichever Phase 7 packet first touches them. R7 in particular: the
tester reached the OPEN-with-failing-gate cell by one `PATCH` (T2), so its trigger condition
already holds and it is folded into the 5b phase-gate repair attempt 3 rather than deferred.

**Trigger:** the Phase 7 frame, when owner tags are assigned.

## Discovered at the Phase 5 (segment 5b) phase gate re-run (2026-09-06)

- **Supervisor: a worker that ends its turn with background agents running is read as FAILED.**
  Twice now a gate worker dispatched Tester/Reviewer in the background, ended its turn, and the
  runtime killed them at 600s; the missing envelope became `definitionOfDone RED` and a false
  trigger 5. Interim: launch with `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0`. Proper fix: the
  supervisor sets that env itself, and a missing envelope is classified `NO_ENVELOPE` (re-derive
  from disk) rather than `FAILED` (count a repair). Evidence:
  `.autopilot/sessions/phase-gate-gate-270f47d2/stderr.log`, checkpoint entry 2026-09-06.

- **Analysis page states "A suppressed group is reported here and never stored" above stored
  rows (Tester T2).** `AnalysisResultCard` renders that sentence unconditionally; on one live
  page over real Postgres, two DISMISSED tombstones for suppressed groups (`adr_tomb`,
  `edge_tomb`) sat below it. ADR 0015 deliberately keeps a DISMISSED row as a tombstone, so
  the sentence describes the pre-ADR rule. Mutation MX4 replaced it with nonsense and the
  dashboard suite stayed `117 passed (117)` — nothing binds it in either direction. Highest
  priority out of this gate. **Do:** reword to state the ADR 0015 exception, and add a fixture
  that asserts the wording. **Trigger:** the next `platform/dashboard/**` packet, before any
  Phase 7 demo. Evidence: `.artifacts/evidence/5b/phase-gate/tester-0eb5d71.md` FINDING T2,
  `tester-0eb5d71/out/T2-cooccurrence.txt`.

- **A gate comparison string can read as satisfied beside the FAIL it justifies (Tester T1).**
  `G3 dominance FAIL (90.0% >= 90.0%)` — the rendered comparison rounds while the verdict
  arithmetic stays exact. One live page carried six identical `90.0% >= 90.0%` strings, three
  PASS and three FAIL. Pre-existing 5a code (`analysis-engine/src/gates.ts:127`), reachable at
  realistic sample sizes (188/209; 200 of the sample sizes at or below 1000 hit it).
  `recommendation.ts:53-58` disclaims the formatting, which is why it does not block. **Do:**
  widen the printed precision, or mark the comparison string as rounded where it renders.
  **Trigger:** the next change to `gates.ts`'s `comparison` field or to `GateTable`.

- **Three non-default claims on a withdrawn card are not fed by `withdrawn` (Tester T3).** The
  §21 Note still advises reviewing counterexamples before removing the branch, `Category` still
  reads `DETERMINISTIC_CANDIDATE`, and `Status` keeps its `status-ok` green class on the
  reachable OPEN-plus-failing-gate cell. None names a deterministic default, which is the class
  `02b886a` closed; `status-ok` is asserted by no test at all. **Do:** feed the three from the
  card-root `withdrawn`, or state in the component doc why each is deliberately ungated.
  **Trigger:** the next change to `recommendation-card.tsx`.

- **PATCH `note` with a NUL byte is an unhandled 500 (Tester T4).** A NUL in the recommendation
  status `note` surfaces a raw `PrismaClientKnownRequestError` P2039, where the same byte on the
  telemetry path is a documented per-event REJECTED with a drop reason. Inconsistent handling of
  one input class across two edges. **Do:** validate the note at the schema edge, or map P2039 to
  a 4xx. **Trigger:** the next change to `recommendations.controller.ts`.

- **A second PATCH with the same status and no note destroys the human note (Tester T5).**
  Re-sending the current status with no `note` nulls `statusNote` and moves `statusChangedAt`,
  so a no-op call silently discards a human annotation and rewrites its timestamp. **Do:** treat
  an absent `note` as "leave unchanged", and leave `statusChangedAt` alone when the status did
  not change. **Trigger:** the next change to the recommendation status endpoint.

- **`withdrawn`'s FAIL-versus-not-PASS distinction is unbound (Tester T6, closing R7's other
  half).** Mutation MX3 survives 117/117. Not a live defect: 242,224 brute-forced engine shapes
  produced **0** CANDIDATE groups carrying a `NOT_APPLICABLE` gate, so the two readings cannot
  differ on anything the engine emits today. Related to the §19 two-verdict-rules entry above.
  **Do:** one fixture with a `NOT_APPLICABLE` gate on a card, if §19's ambiguity is ever settled
  toward making that state producible. **Trigger:** the first engine change that lets a CANDIDATE
  carry a `NOT_APPLICABLE` gate.

- **§20.2's "no successful attempt between them" is unbound for a same-key success (Validator
  F-1).** Mutation `RFA-TIMELINE` (`repeated-failed-action.ts:110`, the `else flush()` arm
  removed, so a same-key SUCCESS no longer ends the streak it interrupts) survives `199 passed
(199)` — re-confirmed at `0eb5d71`, previously observed at `fb05e59` and `350730a` and never
  filed. `R5`'s interrupting success uses a _different_ streak key, so no `R` fixture exercises
  the same-key case; under the mutation `F(A) F(A) S(A) F(A)` would emit a 3-attempt finding
  §20.2 forbids. **Do:** add one `R` fixture with a same-key success between failures. It is a
  fixture, not a code change. **Trigger:** the next change to `repeated-failed-action.ts`, or the
  Phase 7 regression pass.

- **Gaps the 5b gate agents named and did not close.** No browser was driven, so CSS class names
  were observed but rendered colours were not. The PATCH-versus-withdrawal concurrency race is
  still **UNKNOWN**, as it was at `350730a`. Only two-option groups were exercised live. The
  `analyzerVersion` component of the fingerprint rule is not reachable through the product.
  **Do:** fold into the Phase 7 regression frame. **Trigger:** the Phase 7 frame.
- **Supervisor: an infrastructure failure is counted as a repair attempt.** Five Phase 6 workers
  died on HTTP 429 (`terminal_reason: api_error`, three with `num_turns: 1`) and each missing
  envelope incremented `repairAttempts`, producing a false trigger 5 after zero real strategies.
  A `terminal_reason` of `api_error` — and any envelope-less exit where the worker made no tool
  call — must be retried or surfaced as an infrastructure stop, never counted against the repair
  bound. Evidence: `.autopilot/sessions/repair-p6.scenario3-*/stdout.log`, checkpoint entry
  2026-09-06.
- **A `kind: "path"` probe pointing at a directory measures that someone started, not that
  anything was delivered.** `runProbe` resolves `path` to bare `existsSync`
  (`scripts/oracle.ts:149`), so any node whose path probe names a _directory_ reports satisfied
  the moment a worker creates it — including a worker that then dies. Observed live at the
  Phase 6 wave gate: `p6.scenario2` reported `DONE` with `pnpm playground:repeated-failure`
  exiting 1 (`ERR_MODULE_NOT_FOUND`), because a rate-limited builder left one untracked
  `scenario.ts` in `playground/scenarios/repeated-failure/` and no `main.ts`. Its second probe,
  `script`, was satisfied by the 2026-09-03 framing commit that registered the command _ahead of
  dispatch_. The lie was load-bearing on progression, not just on reporting: `pnpm flow next`
  returned `WAVE_GATE` instead of `DISPATCH`, so the supervisor would have re-dispatched
  wave-gate repair workers against a packet the oracle insisted was finished. That one node was
  fixed in place (probe tightened to `.../main.ts`); the class was not. `pnpm check:probes`
  passed throughout and was right to — its rule is that a probe may only look inside its own
  node's surface, and this one did. The uncovered rule is different: **existence is not
  delivery.** **Do:** extend `check:probes` to fail, or at minimum WARN, when a `kind: "path"`
  probe resolves to a directory rather than to a file the deliverable must contain — and audit
  the remaining directory-form path probes in `scripts/oracle/graph.json` the same way.
  **Source:** Phase 6 wave gate, 2026-09-06, `.artifacts/evidence/6/wave-gate/wave-gate.md` §2.
  **Trigger:** the next `check:probes` change, or the Phase 7 frame — whichever comes first.
- **The deny floor makes the mandated outcome envelope unwritable, so a clean worker is
  recorded FAILED — and BLOCKED is unreachable.** Every supervised worker is told to write
  `.autopilot/handoffs/<workerId>.json` last, and that "if this file is missing or invalid when
  you exit, the supervisor records FAILED — including after a clean exit, and including when the
  work actually succeeded." But `.claude/autopilot-permissions.json:78-79` denies
  `Edit(./.autopilot/**)` and `Write(./.autopilot/**)`, and a Bash redirect into the same
  directory is refused too. Observed at the Phase 6 wave gate of 2026-09-06: the gate ran to
  completion, produced commit `5935d47` and four evidence artifacts, and could not write its
  envelope. The sharp edge is that **BLOCKED is reported through the same file**, so a worker
  that hits a denied operation cannot take the escape hatch the floor's own comment prescribes
  ("A worker that needs a denied operation has hit trigger 1 or trigger 4 and must report
  BLOCKED") — the escalation channel is inside the denied surface. This is a candidate cause
  for the six "exited without an outcome envelope" failures on this wave, alongside or instead
  of the HTTP 429 already filed above; the two are indistinguishable from the supervisor's side,
  which sees only a missing file. Group 4's intent is a worker that cannot rewrite the run's
  bounds, forge a gate record, or grant itself permissions — the gate-record half is already
  covered by the separate `.artifacts/gates/**` and `Bash(pnpm flow record:*)` denials, so the
  envelope is caught by breadth, not by design. **Do:** narrow the deny to the supervisor state
  the floor actually means to protect (e.g. `.autopilot/*.md`, `.autopilot/sessions/**`) and
  allow `Write(./.autopilot/handoffs/**)`, which is the worker's own mandated output and is
  named after its own workerId; or have the supervisor accept an envelope written to
  `.artifacts/evidence/**` as a fallback. Until then a worker's only recourse is to leave the
  envelope elsewhere and hope it is found. **Source:** Phase 6 wave gate, 2026-09-06 —
  envelope content preserved at `.artifacts/evidence/6/wave-gate/worker-outcome.json`.
  **Trigger:** before the next unattended `pnpm autopilot` run.

## Flushed at the Phase 6 wave gate, wave 2 (2026-10-25)

### Make seed-range handling identical across playground scenario CLIs

**Source:** Validator, Phase 6 wave gate for `p6.scenario2`/`p6.scenario3`, 2026-10-25 —
`.artifacts/evidence/6/wave-gate/validator-wave2.md`, edge case 8.

Both scenario entry points parse `--seed=` with the identical `SEED_PATTERN` regex and
neither bounds the value to int32. Given `--seed=99999999999` they then disagree:
`playground/scenarios/repeated-failure/main.ts` throws and exits 1 on the
`createSeededComponents` range guard, while `playground/scenarios/deterministic-decision/main.ts`
silently wraps through `seedFor`'s `| 0` and exits 0 — and its banner still prints the
unwrapped seed, so the run is reproducible only by the wrapped value nobody saw. Deferred
because no Phase 6 Definition of Done item constrains out-of-range seeds, and both scenarios
are correct for every seed a caller is told to use. **Do:** pick one behaviour — reject at
parse time in both, with the bound stated in the usage line — and have the banner print the
seed actually used, never the one typed. Note for `p6.seed-repro`: the determinism claim it
proves is about equal in-range seeds, so this divergence does not weaken it; do not widen that
packet to cover this. **Trigger:** before Phase 7's `p7.docker-smoke`, which rehearses the §25
demo from a clean clone and is where a wrapped seed would first mislead someone.

### Adjacent playground seeds overlap almost entirely under server dedup

**Source:** Validator, Phase 6 wave gate (segment 6), 2026-10-25 —
`.artifacts/evidence/6/wave-gate/validator-final.md`, F3–F5.

`deterministic-decision`'s `seedFor = (seed + index) | 0` makes seed 43 re-emit 65 of seed 42's 66
per-run seeds, so two adjacent-seed runs posted to one API dedup on `(runId, eventId)` nearly to
nothing (read from code, not run against a server). Related informational notes: the control
cohort sits exactly at the G1 threshold (30 >= 30), so any threshold bump above 30 silently costs
the "fails only G2" property; and commit 060f793 changes no tracked file (its evidence is
gitignored), so "seed reproducibility verified" is checkable only from the validator re-run.
**Do:** derive per-run seeds with a hash of `(seed, index)` rather than addition; keep the control's
G1 margin above zero or assert it is deliberately zero. **Trigger:** before Phase 7's
`p7.docker-smoke` posts more than one seed to the same API.

## Discovered at the Phase 7 wave gate (segment 7, 2026-11-06)

**Source:** Validator, `.artifacts/evidence/7/wave-gate/validator.md` (F1-F8) and the Phase 6 reviewer residuals carried in `.artifacts/backlog/pending.md`. None blocks the gate.

### Phase 6 residuals (reviewer; open after f5730fc)

- **ST-2 (MEDIUM):** migration drops NOT NULL on four group-key columns with no per-category CHECK; mapper guard half-checks. **Trigger:** next change to recommendations schema/migrations.
- **ST-3 (LOW):** `MIN_CONSECUTIVE_FAILURES` (engine) and `REPEATED_FAILED_ACTION_MIN_ATTEMPTS` (shared) duplicate the §20.2 threshold; no equality test. **Trigger:** any change to the threshold.
- **SC-2 (LOW):** vanished DISMISSED §20.2 row keeps frozen evidence; refresh tombstone or amend ADR 0016. **Trigger:** recommendation lifecycle work.
- **SC-3 (LOW):** dashboard rendering of REPEATED_FAILED_ACTION recs; supersedes/closes the entries at "§20.2's analyzer is reachable by nothing the Playground emits" and the additive-seed half of "Adjacent playground seeds". **Trigger:** dashboard polish.

### Phase 7 validator findings

- **F1 (MEDIUM, plan):** no Phase 7 packet owns `docker/**` or `docker-compose.yml`; validation-found infra defects (e15ee41, 86bde9a) were fixed outside any `allowed_paths`. **Do:** give docker-smoke a repair path/allowed_paths for infra files. **Trigger:** next plan revision.
- **F2 (MEDIUM, p7.ci-full):** CI never run on these commits (main 37 ahead of origin). **Do:** observe first real CI run; watch junit `--outputFile.junit` and `docker rm` on Linux. **Trigger:** first push.
- **F3 (LOW, p7.e2e):** E2E 1 silence assertions can't flip (mutating `MIN_CONSECUTIVE_FAILURES` 3->1 leaves all green); E2E 4 doesn't assert `repeatedFailedActions` empty for batch-iteration cohort; `expect(counterexamples).toBeDefined()` is presence-only. **Trigger:** next E2E edit.
- **F4 (LOW, p7.readme):** beat 8 shows `G2 context_diversity (2 < 5)`; UI renders `2 >= 5` FAIL. **Trigger:** next README edit.
- **F5 (LOW, p7.readme):** beat 6 says Decision History is one row per decision group; it is one per persisted Recommendation, and the page is /recommendations. **Trigger:** next README edit.
- **F6 (LOW, p7.docker-smoke):** rehearsal predates the README rewrite, was curl-level with `--build`; README commands and Analyze form not replayed in a browser. **Trigger:** before release/demo.
- **F7 (INFO):** plan §25 illustrative numbers (48 samples, 95.7%) are stale vs the fixture (36 samples, 34/2, 93.8%); CI docker job only checks `/health`, so removing the `migrate` service would still pass. **Do:** add an ingest smoke to the docker CI job. **Trigger:** CI changes.
- **F8 (INFO):** README L95 "never learns what would have happened" - reword to avoid "learns". **Trigger:** next README edit.

## Phase 7 phase-gate findings (flushed)

## E2E 1 silence is vacuous for analyzer reasons

Phase 7 gate tester C2 (MEDIUM). `playground/cli/happy-path.ts` emits no Decision and no failed
ToolCall, so E2E 1's silence assertion stays green under analyzer-threshold mutation. Fix: give the
happy path a decision/successful tool call workload (outside `p7.e2e` allowed_paths), then assert
`decision.count() > 0` before the silence check. Trigger: next Playground happy-path edit.

## Record p7.docker-smoke ownership deviation

Phase 7 reviewer SC4 (LOW). `p7.docker-smoke` is a Validator packet but edited `docker/**` and
`docker-compose.yml` (e15ee41, 86bde9a); ownership was granted afterwards (71a65c7). The fixes
repaired DONE `p1.docker-runtime` surface and were required by the rehearsal (TS2307 x51; 503
"table public.Run does not exist"). Process record only.

## Discovered while scanning real Claude Code sessions (2026-11-07)

### Import Claude Code session logs as telemetry — the first real data source

**Source:** a stdlib Python scanner over `~/.claude/projects/*/*.jsonl`, built 2026-11-07 outside
this repo (kept in El's personal vault as `tools/scanner/`); it ran on 19 real sessions across 5
repos. Deferred by a decision council the same day: Phase 7 closes first.

Every workload the platform has analyzed is simulated (README Limits: "The Playground is
simulated"). Claude Code already writes a structured log of every model call (model, input,
cache-read/cache-write, output and thinking tokens), every tool call with its input, and every
tool result with `is_error`. An importer that maps one session to one Run, assistant messages to
`model_call.recorded` and tool use/result pairs to `tool_call.recorded` gives the analyzers real
traffic with **no new event types and no new recommendation types**: `REPEATED_FAILED_ACTION`
already covers the scanner's loop check. It should enter through the public SDK or the ingest
API, not write to the database, so the platform boundary holds.

Ruled out: rewriting the Python scanner in TypeScript. The importer replaces it; the scanner's
report on sanitized real logs becomes the importer's parity fixtures, then the scanner is
deleted. Cost, cache and model-routing findings are not this item. They are §27's Cost
Analysis, Model Comparison and Provider Routing Recommendations, and stay there.

Before building: decide how `contextKey` is derived for imported decisions (ADR 0003 says the
caller computes it, so the importer is the caller), and redact prompt text and tool inputs by
default, since session logs carry source code and secrets.

**Trigger:** Phase 7 gate GREEN (`pnpm flow next` returns COMPLETE). Worth doing once there are
at least 20 real sessions of logs to import (19 existed on 2026-11-07).

## Flushed at the segment 1 (Phase 1) wave gate re-run (2026-11-07)

Source evidence: `.artifacts/evidence/1/wave-gate/review.md`, `review-2.md`, `validation.md`,
`validation-2.md`. All non-blocking; blocking S-1/S-2/S-3 fixed in `1c99532`.

### check-secrets skips added lines beginning with `++` (and echoes matched secrets)

**Source:** validator F1 / reviewer S-4; `.artifacts/evidence/1/wave-gate/secrets-edge.log` cases 4-5.
**Trigger:** next edit to `scripts/check-secrets.ts`, or before Phase 7 re-gate — whichever first.
`scanStagedDiff` (`scripts/check-secrets.ts:107-111`) treats `++<key>` as a `+++` header → exit 0.
Track hunk state (headers only between `diff --git` and first `@@`). Also echoes the matched
secret to stderr (:85-87, :152-153; OBS-2) — mask it.

### check-isolation Arm 2 fails open when git fails

**Source:** reviewer S-5, `scripts/check-isolation.ts:68-69,141-143`. **Trigger:** next edit to check-isolation.
`git()` ignores exit status; 0 files scanned → PASS. Assert status 0 and non-zero file count.
Minor: copy filter (:93) tests absolute-path segments, so a checkout under `build/`/`dist/` copies nothing.

### migrate step depends on unpruned devDependency `prisma`

**Source:** reviewer S-6; `docker-compose.yml:30-31`, `docker/api.Dockerfile`. **Trigger:** first image-pruning change.
`.dependency-cruiser.cjs:166-168` claims the image is pruned; it is not. Give migrate its own stage.

### CI docker job discards built images

**Source:** reviewer S-7; `.github/workflows/ci.yml`. **Trigger:** next CI edit.
build-push-action `push: false` without `load: true`; compose then rebuilds uncached.

### Stale comments (Phase 1 surface)

**Source:** reviewer S-8 / R2-5. **Trigger:** next touch of each file.
`pnpm-workspace.yaml` and `.dependency-cruiser.cjs:150-152` (spike "deleted end of Phase 5"; CLAUDE.md
says kept), `.husky/prepare.mjs:1` ("pre-commit runs gates:full"), `prisma.service.ts:6-12` (class doc
now sits on `HEALTH_PROBE_TIMEOUT_MILLIS`), `prisma.service.spec.ts:8-22` ("and nothing else" — now
also tests `isReachable`), rule comments citing historical `MVP_PLAN.md` §17.

### No `dashboard-not-to-api` boundary rule, though three places claim one

**Source:** reviewer R2-1. **Trigger:** next edit to `.dependency-cruiser.cjs` or the dashboard's API imports.
`platform/shared/read/health.ts:8`, `run-view.ts:17`, `BACKLOG.md` (~3051) say `check:boundaries` forbids
dashboard → `platform/api/src/**`; a probe import found 0 violations. Add rule + selftest probe, or fix the claims.

### `tsconfig.depcruise.json` paths are a hand twin of the packages' `exports`

**Source:** reviewer R2-2, validator F-1. **Trigger:** first new workspace package or subpath export.
A package/subpath missing from `paths` silently drops out of the boundary check (S-1 again); the
selftest only covers listed specifiers. `@lengentic/api` has no alias, so a bare import is unflagged
(no live hole: api has no `exports` and no dependents). Generate paths from `exports`, or add a selftest
that every workspace `exports` entry has an alias.

### Boundaries selftest writes probe files into the live tree

**Source:** reviewer R2-3, validator F-3; `scripts/check-boundaries-selftest.ts:73-80`. **Trigger:** first
stray probe file seen, or next edit to the selftest. SIGKILL skips `finally`; the leftover in
`telemetry-sdk/src` breaks build/typecheck (fails loud, not open). Write probes under a gitignored dir.

### /health deadline does not cancel the query; paused DB exhausts the pool

**Source:** reviewer R2-4 (static, not reproduced). **Trigger:** next edit to `platform/database/src/index.ts`
or the health probe. `withDeadline` (`prisma.service.ts:16-26,76`) stops waiting at 3 s but each probe
keeps holding 1 of 10 pool connections; at the 5 s healthcheck the pool fills in <1 min. Set
`query_timeout`/`statement_timeout`.

### Dashboard `invalid` health reason text misstates the cause

**Source:** validator F-2. **Trigger:** next dashboard health UI edit. Empty/HTML body reads "expected object,
received undefined"; Zod messages drop the field path (e.g. `checks.database`).

### validate-handoff.mjs --file prints raw stack on bad input

**Source:** validator O4. **Trigger:** next edit to `.claude/hooks/validate-handoff.mjs`. Fails closed (exit 1); cosmetic.

### p1.debt.* oracle probes pass vacuously [plan]

**Source:** validator O2 / reviewer. **Trigger:** next `graph.json` probe revision (human-owned path).
`/"taskId"/` matches only log-event.schema.json; `/artifacts[/\]handoffs/` only session-handoff hooks;
husky secret probe matches a comment.

### Plan §7 / §10 vs CLAUDE.md drift [plan]

**Source:** reviewer C-1, C-2; validator O3. **Trigger:** before Phase 1 is re-attested against §10.
§7/debt table say pre-commit runs `gates:full` (now a staged ladder; `gates:full` at phase gate + CI;
see also the `gates:full` cost entry above). §10 handoff fields vs current `handoff.schema.json`
(`additionalProperties:false`). CLAUDE.md agrees with code; plan needs a record correction.

## Flushed at the segment 1 (Phase 1) wave gate, p1.docker-runtime (2026-11-07)

Source: `.artifacts/evidence/1/wave-gate/validation-3.md` (validator, verdict GREEN).

### T5 deep sweep cannot tell the depth guard from the per-event catch backstop [p2.ingest-endpoint]

**Source:** validator V3-F1 (mutation: guard blinded at >=3500 survives). **Trigger:** next edit to
`platform/api/test/telemetry.integration.spec.ts` T5 or the ingest depth guard. On Node 26, depths

> =~3500 are REJECTED/INVALID_PAYLOAD by the try/catch backstop (`telemetry.service.ts` ~578, "event could
> not be validated") whether or not the guard runs; only 1500–3000 discriminate. Assert `error.message`
> contains `nests more than`.

### Node 22 / 24 not exercised though engines allow `>=22.13` [plan]

**Source:** validator V3-F3. **Trigger:** next CI matrix edit or Node-version-sensitive fix (cf. 13081c1).
Only Node 26.13 ran locally; add a CI matrix leg for the engines floor.

## Flushed at the segment 1 (Phase 1) phase gate (2026-11-07)

Source: `.artifacts/evidence/1/phase-gate/{tester,reviewer}.md`. Blocking items (hook bypass, depcruise
exclude, precommit playground, plan §10 record) were repaired in the gate-repair commit.

### Non-blocking Phase 1 gate findings [p1.debt]

**Trigger:** next edit to the named file, or Phase 2 start for the first.

- `check:isolation` Arm 2 evadable via a segment-joined `.claude` path (LOW).
- `DATABASE_URL` malformed gives an ~11s DB error instead of env validation (LOW).
- SD-2: stale `dist` in a warm tree can mask a build failure.
- SD-3: raw NUL in `platform/api/test/telemetry.integration.spec.ts:283` makes the secrets sweep skip the file.
- SD-5: the Prisma boundary rule covered only `@prisma/client`; `generated/prisma` path now covered too, `@prisma/*` subpackages not.
- SD-6: mangled backlog entry near BACKLOG.md:5084 (oracle probe matches unrelated files).
- V3-F3: mis-tagged; `.nvmrc` = 24, not 26.
- SC-3: failure-routing evidence is Aug-2026 against the pre-nine-agent harness; re-run a seeded-defect routing test.
- Dashboard render at HEAD and Node 24 run of T5 were not re-observed.

## Usability pass, Phase A (2026-11-14)

### Implement ADR 0017 option A: bundle `shared` into the SDK build [sdk.packaging]

**Trigger:** before the first external install of `@lengentic/telemetry-sdk`.

- Add a bundler (tsup/tsdown) that inlines `@lengentic/shared` into `dist/` and `.d.ts`; `zod` stays a dependency.
- Add a check: `pnpm pack` → install into a temp dir → `import { createTelemetryClient }` runs.
- Registry, scope and provenance are a separate decision.

### Fresh `docker compose up` on a clean checkout not re-observed [docs.quickstart]

**Trigger:** next time the local stack can be torn down (arms-os reads it).

- 2026-11-14: README quick start verified on a clean clone (install, `playground:happy-path`, run visible on `/runs`) against the already-running stack; image build from scratch was not re-run.

## Log Explorer, Phase B (2026-11-14)

### Import harness JSONL into `/logs` [logs.harness-import]

**Trigger:** after `/logs` ships. ADR 0018 reserves `source = harness`; no migration needed.

- One command loads `.artifacts/telemetry/events.jsonl` (`scripts/lib/log.ts`) into `LogEvent`.

### `LogEvent` retention and backfill [logs.retention]

**Trigger:** first time `LogEvent` size matters, or someone needs pre-migration runs in `/logs`.

- `db:prune --older-than <duration>` (ADR 0018 §8).
- Optional backfill of `LogEvent` from Run/Step/ToolCall/Error/Decision/ModelCall rows (ADR 0018 §7).
