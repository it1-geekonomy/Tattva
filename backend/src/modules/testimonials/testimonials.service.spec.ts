import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { NotFoundException } from '@nestjs/common';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { TestimonialsService } from './testimonials.service';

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
    testimonial: {
      create: async (args: { data: Record<string, unknown> }) => ({
        id: 'testimonial-1',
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

  return new TestimonialsService(prisma, cdn);
}

describe('TestimonialsService', () => {
  it('creates a testimonial with optional client and testimonial CDN images', async () => {
    const service = createService();

    const created = await service.create(
      {
        clientName: '  Aarav Mehta  ',
        projectName: '  Serene Villa  ',
        message: '  Wonderful execution!  ',
        status: ContentStatus.PUBLISHED,
      },
      {
        clientImage: [makeFile('client.webp')],
        testimonialImage: [makeFile('project.webp')],
      },
    );

    assert.equal(created.clientName, 'Aarav Mehta');
    assert.equal(created.projectName, 'Serene Villa');
    assert.equal(created.message, 'Wonderful execution!');
    assert.equal(
      created.clientImageUrl,
      'https://cdn.example.com/testimonials/client.webp',
    );
    assert.equal(
      created.testimonialImageUrl,
      'https://cdn.example.com/testimonials/project.webp',
    );
    assert.equal(created.status, ContentStatus.PUBLISHED);
  });

  it('creates a testimonial without images when none are uploaded', async () => {
    const service = createService();

    const created = await service.create({
      clientName: 'Diya Rao',
      message: 'Great service.',
    });

    assert.equal(created.projectName, null);
    assert.equal(created.clientImageUrl, null);
    assert.equal(created.testimonialImageUrl, null);
    assert.equal(created.status, ContentStatus.DRAFT);
  });

  it('cleans up uploaded CDN images if Prisma create fails', async () => {
    const deletedUrls: Array<string | null | undefined> = [];
    const service = createService({
      prisma: {
        testimonial: {
          create: async () => {
            throw new Error('db create failed');
          },
        },
      },
      cdn: {
        upload: async (file: CdnFile) =>
          `https://cdn.example.com/testimonials/${file.originalname}`,
        delete: async (url?: string | null) => {
          if (url) deletedUrls.push(url);
        },
      },
    });

    await assert.rejects(
      () =>
        service.create(
          { clientName: 'Aarav', message: 'Great!' },
          {
            clientImage: [makeFile('client.webp')],
            testimonialImage: [makeFile('project.webp')],
          },
        ),
      /db create failed/,
    );

    assert.deepEqual(deletedUrls, [
      'https://cdn.example.com/testimonials/client.webp',
      'https://cdn.example.com/testimonials/project.webp',
    ]);
  });

  it('filters public testimonials and paginates findAll and findDeleted', async () => {
    const rows = [
      {
        id: 'testimonial-1',
        clientName: 'Aarav Mehta',
        projectName: 'Serene Villa',
        message: 'Great!',
        status: ContentStatus.PUBLISHED,
        deletedAt: null,
      },
    ];
    let capturedWhere: Record<string, unknown> | undefined;
    let capturedOrderBy: unknown;

    const service = createService({
      prisma: {
        testimonial: {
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

    await service.findAllPublic();
    assert.deepEqual(capturedWhere, {
      status: 'published',
      deletedAt: null,
    });
    assert.deepEqual(capturedOrderBy, [{ createdAt: 'desc' }]);

    const active = await service.findAll({
      page: 1,
      limit: 10,
      status: ContentStatus.PUBLISHED,
      search: 'Villa',
    });
    assert.deepEqual(capturedWhere, {
      status: 'published',
      deletedAt: null,
      OR: [
        { clientName: { contains: 'Villa', mode: 'insensitive' } },
        { projectName: { contains: 'Villa', mode: 'insensitive' } },
        { message: { contains: 'Villa', mode: 'insensitive' } },
      ],
    });
    assert.deepEqual(active.data, rows);
    assert.deepEqual(active.meta, {
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    });

    await service.findDeleted({ page: 1, limit: 10 });
    assert.deepEqual(capturedWhere, { deletedAt: { not: null } });
    assert.deepEqual(capturedOrderBy, [{ deletedAt: 'desc' }]);
  });

  it('throws NotFoundException when testimonial is missing on findOne or restore', async () => {
    const service = createService();
    await assert.rejects(
      () => service.findOne('missing-id'),
      NotFoundException,
    );
    await assert.rejects(
      () => service.restore('missing-id'),
      NotFoundException,
    );
  });

  it('replaces CDN images on update, soft-deletes on remove, and restores on restore', async () => {
    const deletedUrls: Array<string | null | undefined> = [];
    let softDeleted = false;
    let restored = false;

    const service = createService({
      prisma: {
        testimonial: {
          findFirst: async (args: { where: Record<string, unknown> }) => {
            if (args.where.deletedAt === null) {
              return {
                id: 'testimonial-1',
                clientName: 'Old Client',
                projectName: 'Old Project',
                message: 'Old message',
                clientImageUrl:
                  'https://cdn.example.com/testimonials/old-client.webp',
                testimonialImageUrl:
                  'https://cdn.example.com/testimonials/old-project.webp',
                status: ContentStatus.DRAFT,
                deletedAt: null,
              };
            }
            return {
              id: 'testimonial-1',
              deletedAt: new Date(),
            };
          },
          update: async (args: {
            where: { id: string };
            data: Record<string, unknown>;
          }) => {
            if (args.data.deletedAt instanceof Date) softDeleted = true;
            if (args.data.deletedAt === null) restored = true;
            return {
              id: args.where.id,
              ...args.data,
            };
          },
        },
      },
      cdn: {
        upload: async (file: CdnFile) =>
          `https://cdn.example.com/testimonials/${file.originalname}`,
        delete: async (url?: string | null) => {
          if (url) deletedUrls.push(url);
        },
      },
    });

    const updated = await service.update(
      'testimonial-1',
      {
        clientName: '  New Client  ',
        status: ContentStatus.PUBLISHED,
      },
      {
        clientImage: [makeFile('new-client.webp')],
        testimonialImage: [makeFile('new-project.webp')],
      },
    );

    assert.equal(updated.clientName, 'New Client');
    assert.equal(
      updated.clientImageUrl,
      'https://cdn.example.com/testimonials/new-client.webp',
    );
    assert.equal(
      updated.testimonialImageUrl,
      'https://cdn.example.com/testimonials/new-project.webp',
    );
    assert.deepEqual(deletedUrls, [
      'https://cdn.example.com/testimonials/old-client.webp',
      'https://cdn.example.com/testimonials/old-project.webp',
    ]);

    await service.remove('testimonial-1');
    assert.equal(softDeleted, true);

    const restoredRow = await service.restore('testimonial-1');
    assert.equal(restored, true);
    assert.equal(restoredRow.deletedAt, null);
  });

  it('rolls back newly uploaded images on update DB failure and preserves them if old-image delete fails', async () => {
    const deletedOnDbFailure: Array<string | null | undefined> = [];
    const failingUpdateService = createService({
      prisma: {
        testimonial: {
          findFirst: async () => ({
            id: 'testimonial-1',
            clientImageUrl:
              'https://cdn.example.com/testimonials/old-client.webp',
            testimonialImageUrl: null,
            deletedAt: null,
          }),
          update: async () => {
            throw new Error('db update failed');
          },
        },
      },
      cdn: {
        upload: async (file: CdnFile) =>
          `https://cdn.example.com/testimonials/${file.originalname}`,
        delete: async (url?: string | null) => {
          if (url) deletedOnDbFailure.push(url);
        },
      },
    });

    await assert.rejects(
      () =>
        failingUpdateService.update(
          'testimonial-1',
          {},
          { clientImage: [makeFile('new-client.webp')] },
        ),
      /db update failed/,
    );
    assert.deepEqual(deletedOnDbFailure, [
      'https://cdn.example.com/testimonials/new-client.webp',
    ]);

    const deletedOnCleanupFailure: Array<string | null | undefined> = [];
    const failingDeleteOldService = createService({
      prisma: {
        testimonial: {
          findFirst: async () => ({
            id: 'testimonial-1',
            clientImageUrl:
              'https://cdn.example.com/testimonials/old-client.webp',
            testimonialImageUrl: null,
            deletedAt: null,
          }),
          update: async (args: { data: Record<string, unknown> }) => ({
            id: 'testimonial-1',
            ...args.data,
          }),
        },
      },
      cdn: {
        upload: async (file: CdnFile) =>
          `https://cdn.example.com/testimonials/${file.originalname}`,
        delete: async (url?: string | null) => {
          if (url) deletedOnCleanupFailure.push(url);
          throw new Error('r2 delete failed');
        },
      },
    });

    await assert.rejects(
      () =>
        failingDeleteOldService.update(
          'testimonial-1',
          {},
          { clientImage: [makeFile('new-client.webp')] },
        ),
      /r2 delete failed/,
    );
    assert.deepEqual(deletedOnCleanupFailure, [
      'https://cdn.example.com/testimonials/old-client.webp',
    ]);
  });
});
