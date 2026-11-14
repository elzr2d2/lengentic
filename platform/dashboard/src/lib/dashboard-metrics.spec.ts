import { describe, expect, it } from 'vitest';
import type { RunSummaryView } from '@lengentic/shared/read';
import { computeKpis, recentFailedRuns, runsPerDay } from './dashboard-metrics';

const NOW = new Date('2026-11-14T12:00:00.000Z');
const TZ = 'UTC';

function run(
  id: string,
  status: RunSummaryView['status'],
  startedAt: string | null,
  receivedAt = startedAt ?? '2026-11-14T00:00:00.000Z',
): RunSummaryView {
  return {
    id,
    traceId: `t-${id}`,
    workflowName: 'wf',
    workflowVersion: '1',
    status,
    startedAt,
    completedAt: null,
    receivedAt,
    lastEventAt: receivedAt,
    metadata: null,
  };
}

const RUNS = [
  run('a', 'COMPLETED', '2026-11-14T11:30:00.000Z'),
  run('b', 'FAILED', '2026-11-14T09:00:00.000Z'),
  run('c', 'STALE', '2026-11-13T20:00:00.000Z'),
  run('d', 'FAILED', '2026-11-12T08:00:00.000Z'),
  run('e', 'COMPLETED', '2026-12-04T20:00:00.000Z'), // future-dated: mock data or clock skew
  run('f', 'RUNNING', null, '2026-11-14T10:00:00.000Z'), // no run.started yet: falls back to receivedAt
];

describe('computeKpis', () => {
  it('counts today in the given time zone, stale now, and open recommendations', () => {
    const k = computeKpis(RUNS, ['OPEN', 'OPEN', 'DISMISSED'], NOW, TZ);
    expect(k).toEqual({
      runsToday: 3,
      failedToday: 1,
      staleNow: 1,
      openRecommendations: 2,
      future: 1,
    });
  });

  it('uses the time zone for "today"', () => {
    // Jerusalem is UTC+2 in November. 2026-11-13T22:30Z is 14 Nov 00:30 there (today);
    // 2026-11-14T23:30Z is 15 Nov 01:30 there (not today).
    const runs = [
      run('x', 'COMPLETED', '2026-11-13T22:30:00.000Z'),
      run('y', 'COMPLETED', '2026-11-14T23:30:00.000Z'),
    ];
    const k = computeKpis(runs, [], new Date('2026-11-14T12:00:00.000Z'), 'Asia/Jerusalem');
    expect(k.runsToday).toBe(1);
  });
});

describe('runsPerDay', () => {
  it('returns one bucket per day, oldest first, counted by status, with today marked partial', () => {
    const days = runsPerDay(RUNS, 3, NOW, TZ);
    expect(days).toEqual([
      { day: '2026-11-12', partial: false, RUNNING: 0, COMPLETED: 0, FAILED: 1, STALE: 0 },
      { day: '2026-11-13', partial: false, RUNNING: 0, COMPLETED: 0, FAILED: 0, STALE: 1 },
      { day: '2026-11-14', partial: true, RUNNING: 1, COMPLETED: 1, FAILED: 1, STALE: 0 },
    ]);
  });
});

describe('recentFailedRuns', () => {
  it('returns FAILED runs, newest first, capped', () => {
    expect(recentFailedRuns(RUNS, 5).map((r) => r.id)).toEqual(['b', 'd']);
    expect(recentFailedRuns(RUNS, 1).map((r) => r.id)).toEqual(['b']);
  });
});
