import { fetchRecommendations } from '@/lib/recommendations-api';
import { fetchRunList } from '@/lib/runs-api';
import { buildOpportunities } from '@/lib/opportunities';

export const dynamic = 'force-dynamic';

/**
 * The same "Improve your agents" list the home page shows, as JSON — the input the
 * `lengentic-improve` skill plans from (spec Phase 3). 502 when the API cannot answer: an empty
 * list would tell the skill there is nothing to fix.
 */
export async function GET(): Promise<Response> {
  const [runs, recs] = await Promise.all([
    fetchRunList({ limit: 200, offset: 0 }),
    fetchRecommendations(),
  ]);
  if (runs.kind !== 'ok' || recs.kind !== 'ok') {
    return Response.json(
      { error: 'unavailable', runs: runs.kind, recommendations: recs.kind },
      { status: 502 },
    );
  }
  return Response.json({
    generatedAt: new Date().toISOString(),
    runsCapped: runs.list.hasMore,
    recommendationsCapped: recs.hasMore,
    opportunities: buildOpportunities(runs.list.runs, recs.recommendations),
  });
}
