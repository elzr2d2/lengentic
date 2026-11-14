import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/recommendations-api', () => ({ fetchRecommendations: vi.fn() }));
vi.mock('@/lib/runs-api', () => ({ fetchRunList: vi.fn() }));

import { fetchRecommendations } from '@/lib/recommendations-api';
import { fetchRunList } from '@/lib/runs-api';
import { GET } from './route';

afterEach(() => vi.resetAllMocks());

const at = '2026-11-14T10:00:00.000Z';

describe('GET /api/improve/opportunities', () => {
  it('returns the opportunities as JSON', async () => {
    vi.mocked(fetchRunList).mockResolvedValue({
      kind: 'ok',
      list: {
        runs: [
          {
            id: 'r1',
            traceId: 't',
            workflowName: 'checkout',
            workflowVersion: '2',
            status: 'FAILED',
            startedAt: at,
            completedAt: null,
            receivedAt: at,
            lastEventAt: at,
            metadata: null,
          },
        ],
        limit: 200,
        offset: 0,
        hasMore: false,
      },
    });
    vi.mocked(fetchRecommendations).mockResolvedValue({
      kind: 'ok',
      recommendations: [],
      hasMore: false,
    });

    const res = await GET();
    const body = (await res.json()) as {
      opportunities: { workflowName: string; failedRunIds: string[] }[];
    };

    expect(res.status).toBe(200);
    expect(body.opportunities).toMatchObject([{ workflowName: 'checkout', failedRunIds: ['r1'] }]);
  });

  it('answers 502, not an empty list, when the API is down', async () => {
    vi.mocked(fetchRunList).mockResolvedValue({ kind: 'unreachable', reason: 'x', endpoint: 'e' });
    vi.mocked(fetchRecommendations).mockResolvedValue({
      kind: 'ok',
      recommendations: [],
      hasMore: false,
    });

    expect((await GET()).status).toBe(502);
  });
});
