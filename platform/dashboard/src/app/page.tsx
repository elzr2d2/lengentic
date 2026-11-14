import Link from 'next/link';
import type { ReactNode } from 'react';
import type { RunSummaryView } from '@lengentic/shared/read';
import { fetchHealth, type HealthResult } from '@/lib/api';
import { fetchRecommendations } from '@/lib/recommendations-api';
import { fetchRunList } from '@/lib/runs-api';
import { buildOpportunities, type Opportunity } from '@/lib/opportunities';
import {
  computeKpis,
  recentFailedRuns,
  runMoment,
  runsPerDay,
  type DayBucket,
  type Kpis,
} from '@/lib/dashboard-metrics';

// A dashboard that renders a cached snapshot is a dashboard that lies.
export const dynamic = 'force-dynamic';

const RANGES = [7, 30, 90] as const;
/** The API's own max page size. More than this and the numbers are marked as a lower bound. */
const RUN_WINDOW = 200;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function HomePage({ searchParams }: Props) {
  const params = await searchParams;
  const days = RANGES.find((r) => String(r) === params.days) ?? 7;
  const now = new Date();
  const timeZone =
    process.env.DASHBOARD_TIME_ZONE ?? Intl.DateTimeFormat().resolvedOptions().timeZone;

  const [health, runs, recs] = await Promise.all([
    fetchHealth(),
    fetchRunList({ limit: RUN_WINDOW, offset: 0 }),
    fetchRecommendations(),
  ]);

  const runList = runs.kind === 'ok' ? runs.list.runs : null;
  const capped = runs.kind === 'ok' && runs.list.hasMore;
  const recStatuses = recs.kind === 'ok' ? recs.recommendations.map((r) => r.status) : null;
  const kpis = computeKpis(runList ?? [], recStatuses ?? [], now, timeZone);

  return (
    <div className="dash">
      <header className="dash-head">
        <div>
          <h1>Dashboard</h1>
          <p className="tagline">Agent Observability &amp; Decision Intelligence</p>
        </div>
        <HealthIndicator health={health} />
      </header>

      <section className="grid">
        <KpiRow
          kpis={kpis}
          runsOk={runList !== null}
          recsOk={recStatuses !== null}
          capped={capped}
          timeZone={timeZone}
        />

        <Card
          title="Recent failed runs"
          className="c7"
          aside={<Link href="/runs">All runs &rarr;</Link>}
        >
          {runList ? <FailedRuns runs={recentFailedRuns(runList, 5)} /> : <Unavailable />}
        </Card>

        <Card
          title="Improve your agents"
          className="c5"
          aside={<Link href="/recommendations">Recommendations &rarr;</Link>}
        >
          {runList && recs.kind === 'ok' ? (
            <Improve opportunities={buildOpportunities(runList, recs.recommendations)} />
          ) : (
            <Unavailable />
          )}
        </Card>

        <Card
          title="Runs per day"
          className="c12"
          aside={
            <nav className="range" aria-label="Range">
              {RANGES.map((r) => (
                <Link key={r} href={`/?days=${r}`} aria-current={r === days ? 'page' : undefined}>
                  {r}d
                </Link>
              ))}
            </nav>
          }
        >
          {runList ? (
            <RunsChart
              buckets={runsPerDay(runList, days, now, timeZone)}
              empty={runList.length === 0}
            />
          ) : (
            <Unavailable />
          )}
          {capped && <p className="note">Counts cover the newest {RUN_WINDOW} runs only.</p>}
          {kpis.future > 0 && (
            <p className="note">
              {kpis.future} run(s) dated in the future (mock data or a wrong clock) are not counted.
            </p>
          )}
        </Card>
      </section>
    </div>
  );
}

function KpiRow({
  kpis,
  runsOk,
  recsOk,
  capped,
  timeZone,
}: {
  kpis: Kpis;
  runsOk: boolean;
  recsOk: boolean;
  capped: boolean;
  timeZone: string;
}) {
  const plus = capped ? '+' : '';
  return (
    <>
      <Kpi
        id="runs-today"
        label="Runs today"
        value={runsOk ? `${kpis.runsToday}${plus}` : null}
        href="/runs"
        hint={timeZone}
      />
      <Kpi
        id="failed-today"
        label="Failed today"
        value={runsOk ? `${kpis.failedToday}${plus}` : null}
        href="/runs"
        hint="View failures"
        tone={kpis.failedToday ? 'down' : undefined}
      />
      <Kpi
        id="stale-now"
        label="Stale now"
        value={runsOk ? `${kpis.staleNow}${plus}` : null}
        href="/runs"
        hint="Silent past the API's stale threshold"
        tone={kpis.staleNow ? 'warn' : undefined}
      />
      <Kpi
        id="open-recommendations"
        label="Open recommendations"
        value={recsOk ? String(kpis.openRecommendations) : null}
        href="/recommendations"
        hint="Review"
      />
    </>
  );
}

function Card({
  title,
  className,
  aside,
  children,
}: {
  title: string;
  className: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={`card ${className}`}>
      <div className="card-head">
        <h2 className="card-title">{title}</h2>
        {aside && <span className="aside">{aside}</span>}
      </div>
      {children}
    </section>
  );
}

function Kpi({
  id,
  label,
  value,
  href,
  hint,
  tone,
}: {
  id: string;
  label: string;
  value: string | null;
  href: string;
  hint: string;
  tone?: 'warn' | 'down' | undefined;
}) {
  return (
    <Link href={href} className="card c3 kpi" data-kpi={id}>
      <span className="kpi-label">{label}</span>
      {value === null ? (
        <span className="kpi-value muted">Unavailable</span>
      ) : (
        <span className={`kpi-value ${tone ? `status-${tone}` : ''}`}>{value}</span>
      )}
      <span className="kpi-hint">{hint}</span>
    </Link>
  );
}

const IMPROVE_SHOWN = 3;

function Improve({ opportunities }: { opportunities: Opportunity[] }) {
  if (opportunities.length === 0) {
    return <p className="muted">Nothing to fix: no failed runs and no open recommendations.</p>;
  }
  const rest = opportunities.length - IMPROVE_SHOWN;
  return (
    <>
      <ul className="improve">
        {opportunities.slice(0, IMPROVE_SHOWN).map((op) => (
          <li key={`${op.workflowName}@${op.workflowVersion}`}>
            <b>{op.proposedChange}</b>
            <span className="muted">
              {op.workflowName}
              {op.workflowVersion && ` v${op.workflowVersion}`} · {op.failedRunIds.length} failed
              run{op.failedRunIds.length === 1 ? '' : 's'} · {op.recommendations.length}{' '}
              recommendation{op.recommendations.length === 1 ? '' : 's'}
            </span>
            <span className="links">
              {op.failedRunIds[0] && (
                <Link href={`/runs/${encodeURIComponent(op.failedRunIds[0])}`}>
                  Evidence &rarr;
                </Link>
              )}
              {op.recommendations.length > 0 && (
                <Link href="/recommendations">
                  Counterexamples (
                  {op.recommendations.reduce((n, r) => n + r.counterexampleCount, 0)}) &rarr;
                </Link>
              )}
            </span>
          </li>
        ))}
      </ul>
      <p className="muted">
        {opportunities.length} opportunit{opportunities.length === 1 ? 'y' : 'ies'}
        {rest > 0 && ` · ${rest} more not shown`}
      </p>
    </>
  );
}

function Unavailable() {
  return <p className="muted">Unavailable. The API did not answer. Reload to retry.</p>;
}

function FailedRuns({ runs }: { runs: RunSummaryView[] }) {
  if (runs.length === 0) return <p className="muted">No failed runs in the newest runs.</p>;
  return (
    <ul className="list">
      {runs.map((r) => (
        <li key={r.id}>
          <span>
            <b>{r.workflowName ?? 'unnamed workflow'}</b>
            {r.workflowVersion && <span className="muted"> v{r.workflowVersion}</span>}
          </span>
          <span className="muted">{ago(runMoment(r))}</span>
          <Link href={`/runs/${encodeURIComponent(r.id)}`}>View run &rarr;</Link>
        </li>
      ))}
    </ul>
  );
}

const SERIES = [
  ['COMPLETED', 'ok'],
  ['FAILED', 'down'],
  ['STALE', 'warn'],
  ['RUNNING', 'accent'],
] as const;

function RunsChart({ buckets, empty }: { buckets: DayBucket[]; empty: boolean }) {
  if (empty)
    return <p className="muted">No runs yet. Connect the telemetry SDK to see runs here.</p>;
  const total = (b: DayBucket) => SERIES.reduce((n, [s]) => n + b[s], 0);
  const max = Math.max(1, ...buckets.map(total));
  return (
    <>
      <div className="chart" role="img" aria-label="Runs per day by status. Table below.">
        {buckets.map((b) => (
          <div
            key={b.day}
            className={`bar ${b.partial ? 'partial' : ''}`}
            title={`${b.day}${b.partial ? ' (so far)' : ''}: ${total(b)} runs`}
          >
            {SERIES.map(([s, tone]) =>
              b[s] ? (
                <span
                  key={s}
                  className={`seg seg-${tone}`}
                  style={{ height: `${(b[s] / max) * 100}%` }}
                />
              ) : null,
            )}
          </div>
        ))}
      </div>
      <div className="legend">
        {SERIES.map(([s, tone]) => (
          <span key={s}>
            <i className={`seg-${tone}`} /> {s.toLowerCase()}
          </span>
        ))}
      </div>
      <details>
        <summary>Table view</summary>
        <table>
          <thead>
            <tr>
              <th>Day</th>
              {SERIES.map(([s]) => (
                <th key={s}>{s.toLowerCase()}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {buckets.map((b) => (
              <tr key={b.day}>
                <td>
                  {b.day}
                  {b.partial ? ' (so far)' : ''}
                </td>
                {SERIES.map(([s]) => (
                  <td key={s}>{b[s]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}

function HealthIndicator({ health }: { health: HealthResult }) {
  const [state, text] =
    health.kind === 'unreachable'
      ? (['down', 'API unreachable'] as const)
      : health.kind === 'invalid'
        ? (['warn', `API answered HTTP ${health.httpStatus}`] as const)
        : health.report.checks.database === 'up'
          ? (['ok', 'API healthy'] as const)
          : (['down', 'Database down'] as const);
  return (
    <details className="health">
      <summary className={`status status-${state}`}>{text}</summary>
      <div className="health-body">
        {health.kind === 'reachable' && (
          <code>
            up · HTTP {health.httpStatus} · database {health.report.checks.database} · uptime{' '}
            {health.report.uptimeSeconds}s
          </code>
        )}
        {health.kind === 'invalid' && (
          <>
            <code>up · HTTP {health.httpStatus}</code>
            <p className="muted">unexpected /health body: {health.reason}</p>
          </>
        )}
        {health.kind === 'unreachable' && (
          <>
            <code>{health.endpoint}/health</code>
            <p className="muted">{health.reason}</p>
          </>
        )}
      </div>
    </details>
  );
}

function ago(at: Date): string {
  const s = Math.max(0, Math.round((Date.now() - at.getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86_400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86_400)}d ago`;
}
