import type { Recommendation } from '@lengentic/shared';
import type { RunSummaryView } from '@lengentic/shared/read';

/**
 * "Improve your agents": what to fix, grouped by workflow + version, built only from evidence
 * Lengentic already holds — FAILED runs and OPEN recommendations. No severity score and no
 * promised savings (spec Non-goals): the ordering is plain counts, and every row links back to
 * the runs and recommendations it came from.
 *
 * This is also the input the `lengentic-improve` skill plans from (spec Phase 3).
 */
export interface Opportunity {
  workflowName: string;
  workflowVersion: string;
  proposedChange: string;
  failedRunIds: string[];
  recommendations: { id: string; decisionType: string; counterexampleCount: number }[];
}

const UNNAMED = 'unnamed workflow';

export function buildOpportunities(
  runs: readonly RunSummaryView[],
  recommendations: readonly Recommendation[],
): Opportunity[] {
  const byKey = new Map<string, Opportunity>();
  const get = (name: string | null, version: string | null): Opportunity => {
    const workflowName = name ?? UNNAMED;
    const workflowVersion = version ?? '';
    const key = `${workflowName}\u0000${workflowVersion}`;
    let op = byKey.get(key);
    if (!op) {
      op = {
        workflowName,
        workflowVersion,
        proposedChange: '',
        failedRunIds: [],
        recommendations: [],
      };
      byKey.set(key, op);
    }
    return op;
  };

  for (const r of runs) {
    if (r.status === 'FAILED') get(r.workflowName, r.workflowVersion).failedRunIds.push(r.id);
  }
  for (const rec of recommendations) {
    if (rec.status !== 'OPEN') continue;
    get(rec.groupKey.workflowName, rec.groupKey.workflowVersion).recommendations.push({
      id: rec.id,
      decisionType: rec.groupKey.decisionType,
      counterexampleCount: rec.counterexamples.length,
    });
  }

  const ops = [...byKey.values()];
  for (const op of ops) op.proposedChange = describeChange(op);
  return ops.sort(
    (a, b) =>
      b.failedRunIds.length - a.failedRunIds.length ||
      b.recommendations.length - a.recommendations.length,
  );
}

function describeChange(op: Opportunity): string {
  const parts: string[] = [];
  if (op.recommendations.length > 0) {
    const types = op.recommendations.map((r) => `"${r.decisionType}"`).join(', ');
    parts.push(
      `Make the ${types} decision${op.recommendations.length > 1 ? 's' : ''} deterministic`,
    );
  }
  const n = op.failedRunIds.length;
  if (n > 0)
    parts.push(
      `${parts.length ? 'investigate' : 'Investigate'} ${n} failed run${n > 1 ? 's' : ''}`,
    );
  return parts.join('; ');
}
