import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { SiteType } from '../../common/enums/site-type.enum';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { HomeBannersService } from './home-banners.service';

function createService(overrides?: {
  prisma?: Record<string, unknown>;
  cdn?: Record<string, unknown>;
}) {
  const prisma = {
    homeBanner: {
      create: async (args: { data: Record<string, unknown> }) => ({
        id: 'banner-1',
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
    upload: async () => 'https://cdn.example.com/home-banners/uploaded.webp',
    delete: async () => undefined,
    ...overrides?.cdn,
  } as unknown as CdnService;

  return new HomeBannersService(prisma, cdn);
}

describe('HomeBannersService', () => {
  it('creates a banner from an uploaded file via CdnService', async () => {
    let uploadedFolder = '';
    const service = createService({
      cdn: {
        upload: async (_file: CdnFile, folder: string) => {
          uploadedFolder = folder;
          return 'https://cdn.example.com/home-banners/hero.webp';
        },
      },
    });

    const file: CdnFile = {
      originalname: 'hero.webp',
      mimetype: 'image/webp',
      buffer: Buffer.from('img'),
      size: 3,
    };

    const result = await service.create(
      {
        siteType: SiteType.PREMIUM,
        displayOrder: 2,
        status: ContentStatus.PUBLISHED,
      },
      file,
    );

    assert.equal(uploadedFolder, 'home-banners');
    assert.equal(
      result.bannerImageUrl,
      'https://cdn.example.com/home-banners/hero.webp',
    );
    assert.equal(result.siteType, SiteType.PREMIUM);
    assert.equal(result.displayOrder, 2);
    assert.equal(result.status, ContentStatus.PUBLISHED);
  });

  it('cleans up uploaded CDN file if Prisma create fails', async () => {
    let deletedUrl: string | null | undefined;
    const service = createService({
      prisma: {
        homeBanner: {
          create: async () => {
            throw new Error('db error');
          },
        },
      },
      cdn: {
        upload: async () =>
          'https://cdn.example.com/home-banners/rollback.webp',
        delete: async (url?: string | null) => {
          deletedUrl = url;
        },
      },
    });

    await assert.rejects(
      () =>
        service.create(
          { siteType: SiteType.MODULAR },
          {
            originalname: 'hero.webp',
            mimetype: 'image/webp',
            buffer: Buffer.from('img'),
            size: 3,
          },
        ),
      /db error/,
    );
    assert.equal(
      deletedUrl,
      'https://cdn.example.com/home-banners/rollback.webp',
    );
  });

  it('throws BadRequestException when banner image file is missing', async () => {
    const service = createService();
    await assert.rejects(
      () => service.create({ siteType: SiteType.MODULAR }),
      BadRequestException,
    );
  });

  it('filters public banners by siteType, published status, and deletedAt=null', async () => {
    let capturedWhere: Record<string, unknown> | undefined;
    const service = createService({
      prisma: {
        homeBanner: {
          findMany: async (args: { where: Record<string, unknown> }) => {
            capturedWhere = args.where;
            return [];
          },
        },
      },
    });

    await service.findAllPublic(SiteType.MODULAR);
    assert.deepEqual(capturedWhere, {
      status: 'published',
      deletedAt: null,
      siteType: 'modular',
    });
  });

  it('returns paginated results from findAll and findDeleted', async () => {
    const rows = [
      {
        id: '1',
        siteType: SiteType.MODULAR,
        bannerImageUrl: 'https://cdn.example.com/home-banners/a.webp',
        displayOrder: 1,
        status: ContentStatus.DRAFT,
        deletedAt: null,
      },
    ];
    let capturedWhere: Record<string, unknown> | undefined;
    const service = createService({
      prisma: {
        homeBanner: {
          findMany: async (args: { where: Record<string, unknown> }) => {
            capturedWhere = args.where;
            return rows;
          },
          count: async () => 1,
        },
      },
    });

    const active = await service.findAll({
      page: 1,
      limit: 10,
      siteType: SiteType.MODULAR,
    });
    assert.deepEqual(capturedWhere, { siteType: 'modular', deletedAt: null });
    assert.deepEqual(active.data, rows);
    assert.deepEqual(active.meta, {
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    });

    await service.findDeleted({ page: 1, limit: 10 });
    assert.deepEqual(capturedWhere, { deletedAt: { not: null } });
  });

  it('throws NotFoundException when banner does not exist', async () => {
    const service = createService();
    await assert.rejects(
      () => service.findOne('missing-id'),
      NotFoundException,
    );
  });

  it('replaces CDN image on update, soft-deletes on remove, and restores on restore', async () => {
    let deletedUrl: string | null | undefined;
    let softDeleted = false;
    let restored = false;

    const service = createService({
      prisma: {
        homeBanner: {
          findFirst: async (args: { where: Record<string, unknown> }) => {
            if (args.where.deletedAt === null) {
              return {
                id: 'banner-1',
                siteType: SiteType.PREMIUM,
                bannerImageUrl: 'https://cdn.example.com/home-banners/old.webp',
                displayOrder: 1,
                status: ContentStatus.DRAFT,
                deletedAt: null,
              };
            }
            return {
              id: 'banner-1',
              siteType: SiteType.PREMIUM,
              bannerImageUrl: 'https://cdn.example.com/home-banners/new.webp',
              displayOrder: 1,
              status: ContentStatus.PUBLISHED,
              deletedAt: new Date(),
            };
          },
          update: async (args: {
            where: { id: string };
            data: Record<string, unknown>;
          }) => {
            if (args.data.deletedAt instanceof Date) {
              softDeleted = true;
            }
            if (args.data.deletedAt === null) {
              restored = true;
            }
            return {
              id: args.where.id,
              ...args.data,
            };
          },
        },
      },
      cdn: {
        upload: async () => 'https://cdn.example.com/home-banners/new.webp',
        delete: async (url?: string | null) => {
          deletedUrl = url;
        },
      },
    });

    const updated = await service.update(
      'banner-1',
      { status: ContentStatus.PUBLISHED },
      {
        originalname: 'new.webp',
        mimetype: 'image/webp',
        buffer: Buffer.from('img'),
        size: 3,
      },
    );

    assert.equal(
      updated.bannerImageUrl,
      'https://cdn.example.com/home-banners/new.webp',
    );
    assert.equal(updated.status, ContentStatus.PUBLISHED);
    assert.equal(deletedUrl, 'https://cdn.example.com/home-banners/old.webp');

    await service.remove('banner-1');
    assert.equal(softDeleted, true);

    const restoredBanner = await service.restore('banner-1');
    assert.equal(restored, true);
    assert.equal(restoredBanner.deletedAt, null);
  });
});
