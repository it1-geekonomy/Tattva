import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BadRequestException, NotFoundException } from '@nestjs/common';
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
    $transaction: async (
      arg: Promise<unknown>[] | ((tx: unknown) => Promise<unknown>),
    ) => (typeof arg === 'function' ? arg(prisma) : Promise.all(arg)),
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
  it('creates a team overview with group image and 3 highlights with uploaded logos', async () => {
    const service = createService();

    const created = await service.create(
      {
        heading: '  Meet Our Team  ',
        description: '  Multi-disciplinary studio  ',
        highlights: [
          { title: '  Design-First Thinking  ', description: ' Focused ' },
          { title: 'Collaborative Execution', description: 'Together' },
          { title: 'Quality & Care', description: 'Attention to detail' },
        ],
        status: ContentStatus.PUBLISHED,
      },
      {
        file: [makeFile('group.webp')],
        highlightLogos: [
          makeFile('logo-1.webp'),
          makeFile('logo-2.webp'),
          makeFile('logo-3.webp'),
        ],
      },
    );

    assert.equal(created.heading, 'Meet Our Team');
    assert.equal(created.description, 'Multi-disciplinary studio');
    assert.equal(
      created.groupImageUrl,
      'https://cdn.example.com/team-overview/group.webp',
    );
    assert.deepEqual(created.highlights, [
      {
        title: 'Design-First Thinking',
        description: 'Focused',
        logoUrl: 'https://cdn.example.com/team-overview/highlights/logo-1.webp',
      },
      {
        title: 'Collaborative Execution',
        description: 'Together',
        logoUrl: 'https://cdn.example.com/team-overview/highlights/logo-2.webp',
      },
      {
        title: 'Quality & Care',
        description: 'Attention to detail',
        logoUrl: 'https://cdn.example.com/team-overview/highlights/logo-3.webp',
      },
    ]);
    assert.equal(created.status, ContentStatus.PUBLISHED);
  });

  it('creates without images and rolls back all uploaded CDN files if DB create fails', async () => {
    const service = createService();
    const empty = await service.create({});
    assert.equal(empty.groupImageUrl, null);
    assert.deepEqual(empty.highlights, []);
    assert.equal(empty.status, ContentStatus.DRAFT);

    const deletedUrls: string[] = [];
    const failingService = createService({
      prisma: {
        teamOverview: {
          create: async () => {
            throw new Error('db error');
          },
        },
      },
      cdn: {
        upload: async (file: CdnFile, folder: string) =>
          `https://cdn.example.com/${folder}/${file.originalname}`,
        delete: async (url?: string | null) => {
          if (url) deletedUrls.push(url);
        },
      },
    });

    await assert.rejects(
      () =>
        failingService.create(
          {
            highlights: [{ title: 'A', description: 'B' }],
          },
          {
            file: [makeFile('group.webp')],
            highlightLogos: [makeFile('logo-1.webp')],
          },
        ),
      /db error/,
    );
    assert.deepEqual(deletedUrls, [
      'https://cdn.example.com/team-overview/group.webp',
      'https://cdn.example.com/team-overview/highlights/logo-1.webp',
    ]);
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

  it('replaces group image and highlight logos on update while preserving omitted slots', async () => {
    const emptyService = createService();
    await assert.rejects(
      () => emptyService.findOne('missing'),
      NotFoundException,
    );
    await assert.rejects(
      () => emptyService.restore('missing'),
      NotFoundException,
    );

    const deletedUrls: string[] = [];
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
                  highlights: [
                    {
                      title: 'Old 1',
                      description: 'D1',
                      logoUrl:
                        'https://cdn.example.com/team-overview/highlights/old-1.webp',
                    },
                    {
                      title: 'Keep 2',
                      description: 'D2',
                      logoUrl:
                        'https://cdn.example.com/team-overview/highlights/keep-2.webp',
                    },
                  ],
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
        upload: async (file: CdnFile, folder: string) =>
          `https://cdn.example.com/${folder}/${file.originalname}`,
        delete: async (url?: string | null) => {
          if (url) deletedUrls.push(url);
        },
      },
    });

    const updated = await service.update(
      'overview-1',
      {
        heading: '  Updated  ',
        highlights: [
          { title: 'New 1', description: 'D1' },
          { title: 'Keep 2', description: 'D2 updated' },
        ],
      },
      {
        file: [makeFile('new.webp')],
        highlightLogos: [makeFile('new-1.webp')],
      },
    );

    assert.equal(updated.heading, 'Updated');
    assert.equal(
      updated.groupImageUrl,
      'https://cdn.example.com/team-overview/new.webp',
    );
    assert.deepEqual(updated.highlights, [
      {
        title: 'New 1',
        description: 'D1',
        logoUrl: 'https://cdn.example.com/team-overview/highlights/new-1.webp',
      },
      {
        title: 'Keep 2',
        description: 'D2 updated',
        logoUrl: 'https://cdn.example.com/team-overview/highlights/keep-2.webp',
      },
    ]);
    assert.deepEqual(deletedUrls, [
      'https://cdn.example.com/team-overview/old.webp',
      'https://cdn.example.com/team-overview/highlights/old-1.webp',
    ]);

    await service.remove('overview-1');
    assert.equal(softDeleted, true);

    const restoredRow = await service.restore('overview-1');
    assert.equal(restored, true);
    assert.equal(restoredRow.deletedAt, null);
  });

  it('updates a single highlight atomically inside a row-locked transaction and cleans up old logo', async () => {
    const initialHighlights = [
      {
        title: 'First',
        description: 'D1',
        logoUrl: 'https://cdn.example.com/team-overview/highlights/l1.webp',
      },
      {
        title: 'Second',
        description: 'D2',
        logoUrl: 'https://cdn.example.com/team-overview/highlights/l2.webp',
      },
      {
        title: 'Third',
        description: 'D3',
        logoUrl: 'https://cdn.example.com/team-overview/highlights/l3.webp',
      },
    ];
    const deletedUrls: string[] = [];
    let lockUsed = false;

    const txPrisma = {
      teamOverview: {
        findFirst: async () => ({
          id: 'overview-1',
          highlights: initialHighlights,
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
      $queryRaw: async (strings: TemplateStringsArray) => {
        lockUsed = strings.join('').includes('FOR UPDATE');
        return [{ id: 'overview-1', highlights: initialHighlights }];
      },
    };

    const service = createService({
      prisma: {
        ...txPrisma,
        $transaction: async (fn: (tx: unknown) => Promise<unknown>) =>
          fn(txPrisma),
      },
      cdn: {
        upload: async (file: CdnFile, folder: string) =>
          `https://cdn.example.com/${folder}/${file.originalname}`,
        delete: async (url?: string | null) => {
          if (url) deletedUrls.push(url);
        },
      },
    });

    await assert.rejects(
      () => service.updateHighlight('overview-1', -1, { title: 'Bad' }),
      BadRequestException,
    );
    await assert.rejects(
      () => service.updateHighlight('overview-1', 0, {}),
      BadRequestException,
    );
    await assert.rejects(
      () => service.updateHighlight('overview-1', 3, { title: 'Missing' }),
      NotFoundException,
    );

    const updated = await service.updateHighlight(
      'overview-1',
      2,
      { title: '  Quality & Care Updated  ' },
      makeFile('l3-new.webp'),
    );

    assert.equal(lockUsed, true);
    assert.deepEqual(updated.highlights, [
      initialHighlights[0],
      initialHighlights[1],
      {
        title: 'Quality & Care Updated',
        description: 'D3',
        logoUrl: 'https://cdn.example.com/team-overview/highlights/l3-new.webp',
      },
    ]);
    assert.deepEqual(deletedUrls, [
      'https://cdn.example.com/team-overview/highlights/l3.webp',
    ]);
  });

  it('rolls back uploaded single-highlight logo when transaction fails', async () => {
    const deletedUrls: string[] = [];
    const failingTx = {
      teamOverview: {
        findFirst: async () => ({
          id: 'overview-1',
          highlights: [{ title: 'A', description: 'B', logoUrl: null }],
          deletedAt: null,
        }),
        update: async () => {
          throw new Error('tx failed');
        },
      },
      $queryRaw: async () => [
        {
          id: 'overview-1',
          highlights: [{ title: 'A', description: 'B', logoUrl: null }],
        },
      ],
    };

    const service = createService({
      prisma: {
        ...failingTx,
        $transaction: async (fn: (tx: unknown) => Promise<unknown>) =>
          fn(failingTx),
      },
      cdn: {
        upload: async () =>
          'https://cdn.example.com/team-overview/highlights/rollback.webp',
        delete: async (url?: string | null) => {
          if (url) deletedUrls.push(url);
        },
      },
    });

    await assert.rejects(
      () =>
        service.updateHighlight('overview-1', 0, {}, makeFile('rollback.webp')),
      /tx failed/,
    );
    assert.deepEqual(deletedUrls, [
      'https://cdn.example.com/team-overview/highlights/rollback.webp',
    ]);
  });
});
