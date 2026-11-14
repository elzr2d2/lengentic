import { describe, expect, it } from 'vitest';
import type { Recommendation } from '@lengentic/shared';
import type { RunSummaryView } from '@lengentic/shared/read';
import { buildOpportunities } from './opportunities';

function run(
  id: string,
  status: RunSummaryView['status'],
  workflowName: string | null,
  workflowVersion = '1',
): RunSummaryView {
  const at = '2026-11-14T10:00:00.000Z';
  return {
    id,
    traceId: `t-${id}`,
    workflowName,
    workflowVersion,
    status,
    startedAt: at,
    completedAt: null,
    receivedAt: at,
    lastEventAt: at,
    metadata: null,
  };
}

function rec(
  id: string,
  workflowName: string,
  decisionType: string,
  status: 'OPEN' | 'DISMISSED' = 'OPEN',
  counterexamples = 0,
): Recommendation {
  return {
    id,
    status,
    groupKey: { workflowName, workflowVersion: '1', decisionType, contextKeyVersion: 'v1' },
    counterexamples: Array.from({ length: counterexamples }, () => ({})),
  } as unknown as Recommendation;
}

describe('buildOpportunities', () => {
  it('groups failed runs and open recommendations by workflow + version, most failures first', () => {
    const runs = [
      run('r1', 'FAILED', 'checkout'),
      run('r2', 'FAILED', 'checkout'),
      run('r3', 'COMPLETED', 'checkout'),
      run('r4', 'FAILED', 'research'),
      run('r5', 'COMPLETED', 'billing'),
    ];
    const recs = [
      rec('k1', 'research', 'pick_tool', 'OPEN', 2),
      rec('k2', 'billing', 'route', 'DISMISSED'),
      rec('k3', 'billing', 'retry'),
    ];

    const ops = buildOpportunities(runs, recs);

    expect(
      ops.map((o) => [o.workflowName, o.failedRunIds.length, o.recommendations.length]),
    ).toEqual([
      ['checkout', 2, 0],
      ['research', 1, 1],
      ['billing', 0, 1],
    ]);
    expect(ops[0]!.proposedChange).toBe('Investigate 2 failed runs');
    expect(ops[1]!.proposedChange).toBe(
      'Make the "pick_tool" decision deterministic; investigate 1 failed run',
    );
    expect(ops[1]!.recommendations[0]).toEqual({
      id: 'k1',
      decisionType: 'pick_tool',
      counterexampleCount: 2,
    });
  });

  it('ignores dismissed recommendations and workflows with nothing to fix', () => {
    expect(
      buildOpportunities([run('a', 'COMPLETED', 'x')], [rec('k', 'x', 'd', 'DISMISSED')]),
    ).toEqual([]);
  });

  it('names runs without a workflow as "unnamed workflow"', () => {
    expect(buildOpportunities([run('a', 'FAILED', null, '')], [])[0]!.workflowName).toBe(
      'unnamed workflow',
    );
  });
});
