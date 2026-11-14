import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactElement } from 'react';

vi.mock('@/lib/recommendations-api', () => ({
  fetchRecommendations: vi.fn(),
}));

import { fetchRecommendations } from '@/lib/recommendations-api';
import HomePage from './page';

const NOW = new Date();
const iso = (msAgo: number) => new Date(NOW.getTime() - msAgo).toISOString();

function run(id: string, status: string, startedAt: string, workflowName = 'research') {
  return {
    id,
    traceId: `t-${id}`,
    workflowName,
    workflowVersion: '3',
    status,
    startedAt,
    completedAt: null,
    receivedAt: startedAt,
    lastEventAt: startedAt,
    metadata: null,
  };
}

function stubApi(routes: Record<string, { status: number; body: unknown }>) {
  vi.stubGlobal('fetch', (input: unknown): Promise<Response> => {
    const url = new URL(String(input));
    const route = routes[url.pathname];
    if (!route) return Promise.reject(new Error(`unstubbed ${url.pathname}`));
    return Promise.resolve(new Response(JSON.stringify(route.body), { status: route.status }));
  });
}

const HEALTH = {
  status: 200,
  body: { status: 'ok', uptimeSeconds: 5, checks: { database: 'up' } },
};

async function render(searchParams: Record<string, string> = {}): Promise<string> {
  const page = HomePage({ searchParams: Promise.resolve(searchParams) }) as Promise<ReactElement>;
  return renderToStaticMarkup(await page).replaceAll('<!-- -->', '');
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(fetchRecommendations).mockReset();
});

describe('home dashboard', () => {
  it('shows KPI tiles, recent failed runs and the runs-per-day chart', async () => {
    stubApi({
      '/health': HEALTH,
      '/v1/runs': {
        status: 200,
        body: {
          runs: [
            run('r1', 'FAILED', iso(60_000), 'checkout'),
            run('r2', 'COMPLETED', iso(120_000)),
            run('r3', 'STALE', iso(180_000)),
          ],
          limit: 200,
          offset: 0,
          hasMore: false,
        },
      },
    });
    vi.mocked(fetchRecommendations).mockResolvedValue({
      kind: 'ok',
      hasMore: false,
      recommendations: [
        {
          id: 'k1',
          status: 'OPEN',
          groupKey: {
            workflowName: 'research',
            workflowVersion: '3',
            decisionType: 'pick_tool',
            contextKeyVersion: 'v1',
          },
          counterexamples: [],
        },
        {
          id: 'k2',
          status: 'DISMISSED',
          groupKey: {
            workflowName: 'research',
            workflowVersion: '3',
            decisionType: 'route',
            contextKeyVersion: 'v1',
          },
          counterexamples: [],
        },
      ] as never,
    });

    const html = await render();

    expect(html).toContain('Runs today');
    expect(html).toMatch(/data-kpi="runs-today"[^>]*>[\s\S]*?>3</);
    expect(html).toMatch(/data-kpi="failed-today"[^>]*>[\s\S]*?>1</);
    expect(html).toMatch(/data-kpi="stale-now"[^>]*>[\s\S]*?>1</);
    expect(html).toMatch(/data-kpi="open-recommendations"[^>]*>[\s\S]*?>1</);
    expect(html).toContain('Recent failed runs');
    expect(html).toContain('href="/runs/r1"');
    expect(html).toContain('checkout');
    expect(html).toContain('Runs per day');
    expect(html).toContain('API healthy');
    expect(html).toContain('Improve your agents');
    expect(html).toContain('Investigate 1 failed run');
    expect(html).toContain('Make the &quot;pick_tool&quot; decision deterministic');
  });

  it('says Unavailable, never 0, when the runs API is down', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new Error('connect ECONNREFUSED')));
    vi.mocked(fetchRecommendations).mockResolvedValue({
      kind: 'unreachable',
      reason: 'x',
      endpoint: 'e',
    });

    const html = await render();

    expect(html).toContain('Unavailable');
    expect(html).not.toMatch(/data-kpi="runs-today"[^>]*>[\s\S]*?>0</);
    expect(html).toContain('API unreachable');
  });

  it('shows an empty state when there are no runs yet', async () => {
    stubApi({
      '/health': HEALTH,
      '/v1/runs': { status: 200, body: { runs: [], limit: 200, offset: 0, hasMore: false } },
    });
    vi.mocked(fetchRecommendations).mockResolvedValue({
      kind: 'ok',
      hasMore: false,
      recommendations: [],
    });

    const html = await render();

    expect(html).toContain('No runs yet');
    expect(html).toContain('No failed runs');
    expect(html).toContain('Nothing to fix');
  });
});
