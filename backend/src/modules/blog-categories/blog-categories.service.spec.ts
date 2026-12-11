import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { PrismaService } from '../../prisma/prisma.service';
import { BlogCategoriesService } from './blog-categories.service';

function createService(overrides?: { prisma?: Record<string, unknown> }) {
  const prisma = {
    blogCategory: {
      create: async (args: { data: Record<string, unknown> }) => ({
        id: 'cat-1',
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

  return new BlogCategoriesService(prisma);
}

describe('BlogCategoriesService', () => {
  it('creates a category with published default status and trims name', async () => {
    const service = createService();
    const created = await service.create({ name: '  Interior Design  ' });

    assert.equal(created.name, 'Interior Design');
    assert.equal(created.status, ContentStatus.PUBLISHED);
  });

  it('maps P2002 duplicate category name to ConflictException', async () => {
    const p2002 = new Prisma.PrismaClientKnownRequestError('Duplicate', {
      code: 'P2002',
      clientVersion: '6.0.0',
    });
    const service = createService({
      prisma: {
        blogCategory: {
          create: async () => {
            throw p2002;
          },
        },
      },
    });

    await assert.rejects(
      () => service.create({ name: 'Design' }),
      ConflictException,
    );
  });

  it('lists public, paginated, and deleted categories', async () => {
    let capturedWhere: Record<string, unknown> | undefined;
    const rows = [{ id: 'cat-1', name: 'Architecture' }];

    const service = createService({
      prisma: {
        blogCategory: {
          findMany: async (args: { where: Record<string, unknown> }) => {
            capturedWhere = args.where;
            return rows;
          },
          count: async () => 1,
        },
      },
    });

    await service.findAllPublic();
    assert.deepEqual(capturedWhere, { status: 'published', deletedAt: null });

    const page = await service.findAll({
      page: 1,
      limit: 10,
      status: ContentStatus.PUBLISHED,
      search: 'Arch',
    });
    assert.deepEqual(capturedWhere, {
      status: 'published',
      deletedAt: null,
      name: { contains: 'Arch', mode: 'insensitive' },
    });
    assert.equal(page.meta.total, 1);

    await service.findDeleted({ page: 1, limit: 10 });
    assert.deepEqual(capturedWhere, { deletedAt: { not: null } });
  });

  it('updates, soft-deletes, restores, and throws NotFoundException when missing', async () => {
    let softDeleted = false;
    let restored = false;

    const emptyService = createService();
    await assert.rejects(
      () => emptyService.findOne('missing'),
      NotFoundException,
    );
    await assert.rejects(
      () => emptyService.restore('missing'),
      NotFoundException,
    );

    const service = createService({
      prisma: {
        blogCategory: {
          findFirst: async (args: { where: Record<string, unknown> }) =>
            args.where.deletedAt === null
              ? { id: 'cat-1', name: 'Old', deletedAt: null }
              : { id: 'cat-1', deletedAt: new Date() },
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

    const updated = await service.update('cat-1', { name: '  New Name  ' });
    assert.equal(updated.name, 'New Name');

    await service.remove('cat-1');
    assert.equal(softDeleted, true);

    const restoredCat = await service.restore('cat-1');
    assert.equal(restored, true);
    assert.equal(restoredCat.deletedAt, null);
  });
});
