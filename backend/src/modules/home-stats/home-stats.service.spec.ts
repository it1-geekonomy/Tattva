import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { PrismaService } from '../../prisma/prisma.service';
import { HomeStatsService } from './home-stats.service';

function createService(overrides?: { prisma?: Record<string, unknown> }) {
  const prisma = {
    homeStat: {
      count: async () => 0,
      create: async (args: { data: Record<string, unknown> }) => ({
        id: 'stat-1',
        deletedAt: null,
        ...args.data,
      }),
      findMany: async () => [],
      findFirst: async () => null,
      findUnique: async () => null,
      update: async (args: {
        where: { id: string };
        data: Record<string, unknown>;
      }) => ({
        id: args.where.id,
        ...args.data,
      }),
    },
    $transaction: async (ops: Promise<unknown>[]) => Promise.all(ops),
    ...overrides?.prisma,
  } as unknown as PrismaService;

  return new HomeStatsService(prisma);
}

describe('HomeStatsService', () => {
  it('creates a home stat with default displayOrder and draft status', async () => {
    const service = createService();

    const result = await service.create({
      statValue: ' 250+ ',
      label: ' Projects Delivered ',
      description: ' Across India ',
    });

    assert.equal(result.statValue, '250+');
    assert.equal(result.label, 'Projects Delivered');
    assert.equal(result.description, 'Across India');
    assert.equal(result.displayOrder, 1);
    assert.equal(result.status, ContentStatus.DRAFT);
  });

  it('throws BadRequestException when creating beyond the 5-stat limit', async () => {
    const service = createService({
      prisma: {
        homeStat: {
          count: async () => 5,
        },
      },
    });

    await assert.rejects(
      () =>
        service.create({
          statValue: '10+',
          label: 'Cities',
        }),
      BadRequestException,
    );
  });

  it('returns paginated results from findAll with filters, includeDeleted, and findDeleted', async () => {
    const rows = [
      {
        id: 'stat-1',
        statValue: '250+',
        label: 'Projects Delivered',
        description: null,
        displayOrder: 1,
        status: ContentStatus.PUBLISHED,
        deletedAt: null,
      },
    ];
    let capturedWhere: Record<string, unknown> | undefined;
    let capturedOrderBy: unknown;

    const service = createService({
      prisma: {
        homeStat: {
          findMany: async (args: {
            where: Record<string, unknown>;
            orderBy: unknown;
          }) => {
            capturedWhere = args.where;
            capturedOrderBy = args.orderBy;
            return rows;
          },
          count: async () => 1,
        },
      },
    });

    const active = await service.findAll({
      page: 1,
      limit: 10,
      status: ContentStatus.PUBLISHED,
      search: 'Projects',
    });

    assert.deepEqual(capturedWhere, {
      deletedAt: null,
      status: 'published',
      OR: [
        { label: { contains: 'Projects', mode: 'insensitive' } },
        { statValue: { contains: 'Projects', mode: 'insensitive' } },
        { description: { contains: 'Projects', mode: 'insensitive' } },
      ],
    });
    assert.deepEqual(capturedOrderBy, [
      { displayOrder: 'asc' },
      { createdAt: 'desc' },
    ]);
    assert.deepEqual(active.data, rows);
    assert.deepEqual(active.meta, {
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    });

    await service.findAll({ page: 1, limit: 10, includeDeleted: true });
    assert.deepEqual(capturedWhere, {});

    await service.findDeleted({ page: 1, limit: 10 });
    assert.deepEqual(capturedWhere, { deletedAt: { not: null } });
    assert.deepEqual(capturedOrderBy, [{ deletedAt: 'desc' }]);
  });

  it('queries at most 5 published stats ordered for public display', async () => {
    let capturedArgs: Record<string, unknown> | undefined;
    const service = createService({
      prisma: {
        homeStat: {
          findMany: async (args: Record<string, unknown>) => {
            capturedArgs = args;
            return [];
          },
        },
      },
    });

    await service.findPublic();
    assert.deepEqual(capturedArgs, {
      where: {
        deletedAt: null,
        status: 'published',
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      take: 5,
    });
  });

  it('throws NotFoundException when stat does not exist', async () => {
    const service = createService();
    await assert.rejects(
      () => service.findOne('missing-id'),
      NotFoundException,
    );
  });

  it('updates fields on an active stat', async () => {
    const service = createService({
      prisma: {
        homeStat: {
          findFirst: async () => ({
            id: 'stat-1',
            statValue: '100+',
            label: 'Homes',
            description: null,
            displayOrder: 1,
            status: ContentStatus.DRAFT,
            deletedAt: null,
          }),
          update: async (args: {
            where: { id: string };
            data: Record<string, unknown>;
          }) => ({
            id: args.where.id,
            ...args.data,
          }),
        },
      },
    });

    const updated = await service.update('stat-1', {
      statValue: ' 120+ ',
      label: ' Luxury Homes ',
      description: ' Completed ',
      displayOrder: 2,
      status: ContentStatus.PUBLISHED,
    });

    assert.equal(updated.statValue, '120+');
    assert.equal(updated.label, 'Luxury Homes');
    assert.equal(updated.description, 'Completed');
    assert.equal(updated.displayOrder, 2);
    assert.equal(updated.status, ContentStatus.PUBLISHED);
  });

  it('soft-deletes on remove and validates state and limit on restore', async () => {
    let softDeleted = false;
    let restored = false;
    let currentCount = 4;

    const service = createService({
      prisma: {
        homeStat: {
          count: async () => currentCount,
          findFirst: async (args: { where: Record<string, unknown> }) => {
            if (args.where.id === 'stat-1') {
              return { id: 'stat-1', deletedAt: null };
            }
            return null;
          },
          findUnique: async (args: { where: { id: string } }) => {
            if (args.where.id === 'active-stat') {
              return { id: 'active-stat', deletedAt: null };
            }
            if (args.where.id === 'stat-1') {
              return { id: 'stat-1', deletedAt: new Date() };
            }
            return null;
          },
          update: async (args: {
            where: { id: string };
            data: Record<string, unknown>;
          }) => {
            if (args.data.deletedAt instanceof Date) softDeleted = true;
            if (args.data.deletedAt === null) restored = true;
            return { id: args.where.id, ...args.data };
          },
        },
      },
    });

    await service.remove('stat-1');
    assert.equal(softDeleted, true);

    await assert.rejects(
      () => service.restore('missing-id'),
      NotFoundException,
    );
    await assert.rejects(
      () => service.restore('active-stat'),
      BadRequestException,
    );

    currentCount = 5;
    await assert.rejects(() => service.restore('stat-1'), BadRequestException);

    currentCount = 4;
    const restoredStat = await service.restore('stat-1');
    assert.equal(restored, true);
    assert.equal(restoredStat.deletedAt, null);
  });
});
