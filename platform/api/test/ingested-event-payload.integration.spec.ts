import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import type { ConfigService } from '@nestjs/config';
import { PrismaService } from '../src/prisma/prisma.service';
import { TelemetryRepository } from '../src/telemetry/telemetry.repository';
import { TelemetryService } from '../src/telemetry/telemetry.service';
import { DecisionsRepository } from '../src/decisions/decisions.repository';
import { DecisionsService } from '../src/decisions/decisions.service';
import { ModelCallRepository } from '../src/model-call/model-call.repository';
import { ModelCallService } from '../src/model-call/model-call.service';
import { ToolCallRepository } from '../src/tool-call/tool-call.repository';
import { ToolCallService } from '../src/tool-call/tool-call.service';
import { ErrorRepository } from '../src/error/error.repository';
import { ErrorService } from '../src/error/error.service';
import type { Env } from '../src/config/env.schema';

const DATABASE_DIR = path.resolve(__dirname, '../../database');

describe('IngestedEvent stores the accepted event payload (integration)', () => {
  let container: StartedPostgreSqlContainer;
  let prisma: PrismaService;
  let service: TelemetryService;

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:17.6-alpine').start();
    const url = container.getConnectionUri();
    execFileSync('pnpm', ['exec', 'prisma', 'migrate', 'deploy'], {
      cwd: DATABASE_DIR,
      env: { ...process.env, DATABASE_URL: url },
      stdio: 'pipe',
      shell: process.platform === 'win32',
    });
    prisma = new PrismaService({ get: () => url } as unknown as ConfigService<Env, true>);
    await prisma.onModuleInit();
    service = new TelemetryService(
      new TelemetryRepository(prisma),
      new DecisionsService(new DecisionsRepository(prisma)),
      new ModelCallService(new ModelCallRepository(prisma)),
      new ToolCallService(new ToolCallRepository(prisma)),
      new ErrorService(new ErrorRepository(prisma)),
    );
  }, 180_000);

  afterAll(async () => {
    await prisma?.onModuleDestroy();
    await container?.stop();
  });

  it('finds events by a payload field, and a replay does not overwrite it', async () => {
    const event = (runId: string, workflowName: string): Record<string, unknown> => ({
      eventId: `${runId}-start`,
      schemaVersion: '1',
      type: 'run.started',
      entityId: runId,
      runId,
      occurredAt: '2026-11-14T10:00:00.000Z',
      payload: { workflowName, workflowVersion: '1.0.0' },
    });

    const res = await service.ingest([
      event('payload-run-a', 'needle-flow'),
      event('payload-run-b', 'other-flow'),
    ]);
    expect(res.results.map((r) => r.status)).toEqual(['ACCEPTED', 'ACCEPTED']);

    const found = await prisma.client.ingestedEvent.findMany({
      where: { payload: { path: ['payload', 'workflowName'], equals: 'needle-flow' } },
      select: { runId: true, eventId: true, payload: true },
    });
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({
      runId: 'payload-run-a',
      eventId: 'payload-run-a-start',
      payload: { type: 'run.started', payload: { workflowName: 'needle-flow' } },
    });

    const replay = await service.ingest([event('payload-run-a', 'changed-flow')]);
    expect(replay.results[0]).toMatchObject({ status: 'DUPLICATE' });
    expect(
      await prisma.client.ingestedEvent.count({
        where: { payload: { path: ['payload', 'workflowName'], equals: 'needle-flow' } },
      }),
    ).toBe(1);
  }, 30_000);
});
