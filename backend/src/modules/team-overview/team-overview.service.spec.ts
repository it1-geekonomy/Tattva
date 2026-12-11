import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { NotFoundException } from '@nestjs/common';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { TeamOverviewService } from './team-overview.service';

function makeFile(name: string): CdnFile {
  return {
    originalname: name,
    mimetype: 'image/webp',
    buffer: Buffer.from('img'),
    size: 3,
  };
}

function createService(overrides?: {
  prisma?: Record<string, unknown>;
  cdn?: Record<string, unknown>;
}) {
  const prisma = {
    teamOverview: {
      create: async (args: { data: Record<string, unknown> }) => ({
        id: 'overview-1',
        deletedAt: null,
        ...args.data,
      }),
      findMany: async () => [],
      count: async () => 0,
      findFirst: async () => null,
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

  const cdn = {
    upload: async (file: CdnFile, folder: string) =>
      `https://cdn.example.com/${folder}/${file.originalname}`,
    delete: async () => undefined,
    ...overrides?.cdn,
  } as unknown as CdnService;

  return new TeamOverviewService(prisma, cdn);
}

describe('TeamOverviewService', () => {
  it('creates a team overview with optional group image', async () => {
    const service = createService();

    const created = await service.create(
      {
        heading: '  Meet Our Team  ',
        description: '  Multi-disciplinary studio  ',
        status: ContentStatus.PUBLISHED,
      },
      makeFile('group.webp'),
    );

    assert.equal(created.heading, 'Meet Our Team');
    assert.equal(created.description, 'Multi-disciplinary studio');
    assert.equal(
      created.groupImageUrl,
      'https://cdn.example.com/team-overview/group.webp',
    );
    assert.equal(created.status, ContentStatus.PUBLISHED);
  });

  it('creates without an image and cleans up CDN file if DB create fails', async () => {
    const service = createService();
    const empty = await service.create({});
    assert.equal(empty.groupImageUrl, null);
    assert.equal(empty.status, ContentStatus.DRAFT);

    let deletedUrl: string | null | undefined;
    const failingService = createService({
      prisma: {
        teamOverview: {
          create: async () => {
            throw new Error('db error');
          },
        },
      },
      cdn: {
        upload: async () =>
          'https://cdn.example.com/team-overview/rollback.webp',
        delete: async (url?: string | null) => {
          deletedUrl = url;
        },
      },
    });

    await assert.rejects(
      () => failingService.create({}, makeFile('rollback.webp')),
      /db error/,
    );
    assert.equal(
      deletedUrl,
      'https://cdn.example.com/team-overview/rollback.webp',
    );
  });

  it('queries public overview, paginates findAll and findDeleted', async () => {
    let capturedWhere: Record<string, unknown> | undefined;
    const rows = [{ id: 'overview-1', heading: 'Our Studio' }];

    const service = createService({
      prisma: {
        teamOverview: {
          findFirst: async (args: { where: Record<string, unknown> }) => {
            capturedWhere = args.where;
            return rows[0];
          },
          findMany: async (args: { where: Record<string, unknown> }) => {
            capturedWhere = args.where;
            return rows;
          },
          count: async () => 1,
        },
      },
    });

    const pub = await service.findPublic();
    assert.equal(pub?.id, 'overview-1');
    assert.deepEqual(capturedWhere, { status: 'published', deletedAt: null });

    const page = await service.findAll({
      page: 1,
      limit: 10,
      status: ContentStatus.PUBLISHED,
      search: 'Studio',
    });
    assert.equal(page.meta.total, 1);
    assert.deepEqual(capturedWhere, {
      status: 'published',
      deletedAt: null,
      OR: [
        { heading: { contains: 'Studio', mode: 'insensitive' } },
        { description: { contains: 'Studio', mode: 'insensitive' } },
      ],
    });

    await service.findDeleted({ page: 1, limit: 10 });
    assert.deepEqual(capturedWhere, { deletedAt: { not: null } });
  });

  it('replaces CDN image on update, soft-deletes, restores, and throws NotFoundException when missing', async () => {
    const emptyService = createService();
    await assert.rejects(
      () => emptyService.findOne('missing'),
      NotFoundException,
    );
    await assert.rejects(
      () => emptyService.restore('missing'),
      NotFoundException,
    );

    let deletedUrl: string | null | undefined;
    let softDeleted = false;
    let restored = false;

    const service = createService({
      prisma: {
        teamOverview: {
          findFirst: async (args: { where: Record<string, unknown> }) =>
            args.where.deletedAt === null
              ? {
                  id: 'overview-1',
                  groupImageUrl:
                    'https://cdn.example.com/team-overview/old.webp',
                  deletedAt: null,
                }
              : { id: 'overview-1', deletedAt: new Date() },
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
      cdn: {
        upload: async (file: CdnFile) =>
          `https://cdn.example.com/team-overview/${file.originalname}`,
        delete: async (url?: string | null) => {
          deletedUrl = url;
        },
      },
    });

    const updated = await service.update(
      'overview-1',
      { heading: '  Updated  ' },
      makeFile('new.webp'),
    );
    assert.equal(updated.heading, 'Updated');
    assert.equal(
      updated.groupImageUrl,
      'https://cdn.example.com/team-overview/new.webp',
    );
    assert.equal(deletedUrl, 'https://cdn.example.com/team-overview/old.webp');

    await service.remove('overview-1');
    assert.equal(softDeleted, true);

    const restoredRow = await service.restore('overview-1');
    assert.equal(restored, true);
    assert.equal(restoredRow.deletedAt, null);
  });
});
