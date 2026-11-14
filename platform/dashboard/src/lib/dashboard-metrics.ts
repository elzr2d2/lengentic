import { RUN_VIEW_STATUSES, type RunSummaryView, type RunViewStatus } from '@lengentic/shared/read';

/**
 * Pure aggregations behind the home dashboard's KPI row, runs-per-day chart and failed-runs card.
 *
 * A run's moment is `startedAt`, falling back to `receivedAt` while `run.started` has not landed.
 * Runs dated after `now` (mock data, clock skew) are counted separately as `future` and left out of
 * every other number, so a wrong clock never inflates "today".
 */

export interface Kpis {
  runsToday: number;
  failedToday: number;
  /** STALE is derived "now" by the API, so it is not limited to today. */
  staleNow: number;
  openRecommendations: number;
  future: number;
}

export type DayBucket = { day: string; partial: boolean } & Record<RunViewStatus, number>;

export function runMoment(run: RunSummaryView): Date {
  return new Date(run.startedAt ?? run.receivedAt);
}

/** `YYYY-MM-DD` of `date` in `timeZone`. */
export function dayKey(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function computeKpis(
  runs: readonly RunSummaryView[],
  recommendationStatuses: readonly string[],
  now: Date,
  timeZone: string,
): Kpis {
  const today = dayKey(now, timeZone);
  let runsToday = 0;
  let failedToday = 0;
  let staleNow = 0;
  let future = 0;

  for (const run of runs) {
    const at = runMoment(run);
    if (at > now) {
      future += 1;
      continue;
    }
    if (run.status === 'STALE') staleNow += 1;
    if (dayKey(at, timeZone) === today) {
      runsToday += 1;
      if (run.status === 'FAILED') failedToday += 1;
    }
  }

  const openRecommendations = recommendationStatuses.filter((s) => s === 'OPEN').length;
  return { runsToday, failedToday, staleNow, openRecommendations, future };
}

/** `days` buckets ending today, oldest first. Today is `partial`. Missing days are zero-filled. */
export function runsPerDay(
  runs: readonly RunSummaryView[],
  days: number,
  now: Date,
  timeZone: string,
): DayBucket[] {
  const buckets = new Map<string, DayBucket>();
  for (let i = days - 1; i >= 0; i -= 1) {
    const day = dayKey(new Date(now.getTime() - i * 86_400_000), timeZone);
    const bucket = { day, partial: i === 0 } as DayBucket;
    for (const status of RUN_VIEW_STATUSES) bucket[status] = 0;
    buckets.set(day, bucket);
  }

  for (const run of runs) {
    const at = runMoment(run);
    if (at > now) continue;
    const bucket = buckets.get(dayKey(at, timeZone));
    if (bucket) bucket[run.status] += 1;
  }

  return [...buckets.values()];
}

export function recentFailedRuns(runs: readonly RunSummaryView[], limit: number): RunSummaryView[] {
  return runs
    .filter((r) => r.status === 'FAILED')
    .sort((a, b) => runMoment(b).getTime() - runMoment(a).getTime())
    .slice(0, limit);
}
