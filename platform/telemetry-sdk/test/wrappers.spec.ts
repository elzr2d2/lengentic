import { describe, expect, it } from 'vitest';

import { createTelemetryClient, type TelemetryConfig } from '../src/index';
import { FakeScheduler } from './support/fake-scheduler';
import { RecordingTransport } from './support/test-transports';
import { wireContractViolations } from './support/wire-contract';

// Seam: the public entry, observed through the injected transport (what left the process).

const t0 = new Date('2026-11-14T10:00:00.000Z');
const t1 = new Date('2026-11-14T10:00:00.250Z');

function harness(overrides: Partial<TelemetryConfig> = {}) {
  const transport = new RecordingTransport();
  const client = createTelemetryClient({
    transport,
    scheduler: new FakeScheduler(),
    clock: { now: () => t0 },
    ...overrides,
  });
  return { transport, client };
}

const RUN = { workflowName: 'demo-workflow', workflowVersion: 'a1b2c3d' };
const STEP = { name: 'execute', agentName: 'demo-agent', type: 'execute' };

function ofType(transport: RecordingTransport, type: string) {
  return transport.allEvents.filter((e) => e.type === type);
}

function noContractViolations(transport: RecordingTransport) {
  expect(transport.allEvents.flatMap((e) => wireContractViolations(e))).toStrictEqual([]);
}

describe('withStep', () => {
  it('on a throw: records the error, completes FAILED, re-throws the same error', async () => {
    const { transport, client } = harness();
    const run = client.startRun(RUN);
    const boom = new TypeError('tool exploded');

    let caught: unknown;
    try {
      run.withStep(STEP, () => {
        throw boom;
      });
    } catch (error) {
      caught = error;
    }
    await client.shutdown();

    expect(caught).toBe(boom);
    const [completed] = ofType(transport, 'step.completed');
    expect(completed?.payload).toStrictEqual({ status: 'FAILED' });
    const [recorded] = ofType(transport, 'error.recorded');
    expect(recorded?.payload).toMatchObject({ type: 'TypeError', message: 'tool exploded' });
    noContractViolations(transport);
  });

  it('on a rejection: completes FAILED and the caller sees the same rejection', async () => {
    const { transport, client } = harness();
    const run = client.startRun(RUN);
    const boom = new Error('async boom');

    await expect(run.withStep(STEP, () => Promise.reject(boom))).rejects.toBe(boom);
    await client.shutdown();

    expect(ofType(transport, 'step.completed')[0]?.payload).toStrictEqual({ status: 'FAILED' });
    expect(ofType(transport, 'error.recorded')[0]?.payload).toMatchObject({
      type: 'Error',
      message: 'async boom',
    });
  });

  it('on return: completes COMPLETED, records no error, returns the host value unchanged', async () => {
    const { transport, client } = harness();
    const run = client.startRun(RUN);
    const value = { answer: 42 };

    const syncResult = run.withStep(STEP, (step) => {
      expect(step.runId).toBe(run.runId);
      return value;
    });
    const asyncResult = await run.withStep(STEP, () => Promise.resolve(value));
    await client.shutdown();

    expect(syncResult).toBe(value);
    expect(asyncResult).toBe(value);
    expect(ofType(transport, 'step.completed').map((e) => e.payload)).toStrictEqual([
      { status: 'COMPLETED' },
      { status: 'COMPLETED' },
    ]);
    expect(ofType(transport, 'error.recorded')).toHaveLength(0);
    noContractViolations(transport);
  });

  it('nests: a step-level withStep parents the child on that step', async () => {
    const { transport, client } = harness();
    const run = client.startRun(RUN);
    const outer = run.startStep(STEP);
    const innerId = outer.withStep({ ...STEP, name: 'inner' }, (inner) => inner.stepId);
    await client.shutdown();

    const started = ofType(transport, 'step.started').find((e) => e.entityId === innerId);
    expect(started?.payload).toMatchObject({ name: 'inner', parentStepId: outer.stepId });
  });
});

describe('withRun', () => {
  it('on a throw: completes the run FAILED and re-throws the same error', async () => {
    const { transport, client } = harness();
    const boom = new Error('run boom');

    expect(() =>
      client.withRun(RUN, () => {
        throw boom;
      }),
    ).toThrow(boom);
    await client.shutdown();

    expect(ofType(transport, 'run.completed')[0]?.payload).toStrictEqual({ status: 'FAILED' });
  });

  it('on return: completes the run COMPLETED and returns the host value unchanged', async () => {
    const { transport, client } = harness();
    const value = ['a'];

    const result = await client.withRun(RUN, (run) =>
      Promise.resolve(run.withStep(STEP, () => value)),
    );
    await client.shutdown();

    expect(result).toBe(value);
    expect(ofType(transport, 'run.started')).toHaveLength(1);
    expect(ofType(transport, 'run.completed')[0]?.payload).toStrictEqual({
      status: 'COMPLETED',
    });
    noContractViolations(transport);
  });
});

describe('wrapTool', () => {
  it('on a throw: records success=false with the message, and re-throws the same error', async () => {
    const { transport, client } = harness();
    const step = client.startRun(RUN).startStep(STEP);
    const boom = new Error('404 not found');
    const search = step.wrapTool('search', (query: string): string => {
      throw boom;
      return query;
    });

    expect(() => search('cats')).toThrow(boom);
    await client.shutdown();

    const [call] = ofType(transport, 'tool_call.recorded');
    expect(call?.payload).toMatchObject({
      stepId: step.stepId,
      toolName: 'search',
      success: false,
      error: '404 not found',
    });
    noContractViolations(transport);
  });

  it('on return: records input, output, timing and success; returns the host value', async () => {
    let tick = 0;
    const { transport, client } = harness({ clock: { now: () => (tick++ % 2 ? t1 : t0) } });
    const step = client.startRun(RUN).startStep(STEP);
    const hit = { title: 'cats' };
    const search = step.wrapTool('search', (query: string) => {
      expect(query).toBe('cats');
      return Promise.resolve(hit);
    });

    tick = 0;
    const result = await search('cats');
    await client.shutdown();

    expect(result).toBe(hit);
    const [call] = ofType(transport, 'tool_call.recorded');
    expect(call?.payload).toMatchObject({
      toolName: 'search',
      success: true,
      startedAt: t0.toISOString(),
      completedAt: t1.toISOString(),
      durationMs: 250,
    });
    expect(JSON.stringify(call?.payload)).toContain('"cats"');
    expect(JSON.stringify(call?.payload)).toContain('"title"');
    noContractViolations(transport);
  });
});

describe('silent means silent: the wrappers never throw their own errors', () => {
  it('a clock that breaks mid-call never reaches the host', async () => {
    let broken = false;
    const { client } = harness({
      clock: {
        now: () => {
          if (broken) throw new Error('clock broke');
          return t0;
        },
      },
    });
    const step = client.startRun(RUN).startStep(STEP);
    const tool = step.wrapTool('t', () => {
      broken = true; // start time read; the completion read will throw
      return 6;
    });
    expect(tool()).toBe(6);
    await client.shutdown();
  });

  it('a broken clock never reaches the host: value returned, host error re-thrown', async () => {
    const { client } = harness({
      clock: {
        now: () => {
          throw new Error('clock broke');
        },
      },
    });
    const step = client.startRun(RUN).startStep(STEP);
    const hostError = new Error('host');

    expect(step.wrapTool('t', () => 7)()).toBe(7);
    await expect(step.wrapTool('t', () => Promise.resolve(8))()).resolves.toBe(8);
    expect(() =>
      step.wrapTool('t', () => {
        throw hostError;
      })(),
    ).toThrow(hostError);
    await client.shutdown();
  });

  it('a host error whose message getter throws is re-thrown as the same object, and still recorded', async () => {
    const { transport, client } = harness();
    const nasty = new Error('x');
    Object.defineProperty(nasty, 'message', {
      get() {
        throw new Error('getter');
      },
    });

    let caught: unknown;
    try {
      client.withRun(RUN, (run) =>
        run.withStep(STEP, () => {
          throw nasty;
        }),
      );
    } catch (error) {
      caught = error;
    }
    await client.shutdown();

    expect(caught).toBe(nasty);
    expect(ofType(transport, 'step.completed')[0]?.payload).toStrictEqual({ status: 'FAILED' });
    expect(ofType(transport, 'error.recorded')[0]?.payload).toMatchObject({
      type: 'Error',
      message: '[unreadable error]',
    });
  });
});
