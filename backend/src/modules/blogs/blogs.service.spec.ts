import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { BlogsService } from './blogs.service';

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
    blogCategory: {
      findFirst: async () => ({ id: 'cat-1' }),
    },
    blog: {
      create: async (args: { data: Record<string, unknown> }) => ({
        id: 'blog-1',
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
    blogContentBlock: {
      create: async (args: { data: Record<string, unknown> }) => ({
        id: 'block-1',
        ...args.data,
      }),
      findFirst: async () => null,
      update: async (args: {
        where: { id: string };
        data: Record<string, unknown>;
      }) => ({
        id: args.where.id,
        ...args.data,
      }),
      delete: async () => undefined,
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

  return new BlogsService(prisma, cdn);
}

describe('BlogsService', () => {
  it('creates a blog with auto-generated slug, card image, and optional hero image', async () => {
    const service = createService();
    const created = await service.create(
      {
        title: '  Calm Timber Spaces!  ',
        categoryId: 'cat-1',
        blogDate: '2026-12-10',
        readTimeMinutes: 4,
        shortDescription: '  Summary  ',
        introContent: '  Opening paragraph.  ',
      },
      {
        cardImage: [makeFile('card.webp')],
        heroImage: [makeFile('hero.webp')],
      },
    );

    assert.equal(created.title, 'Calm Timber Spaces!');
    assert.equal(created.slug, 'calm-timber-spaces');
    assert.equal(created.introContent, 'Opening paragraph.');
    assert.equal(
      created.cardImageUrl,
      'https://cdn.example.com/blogs/card.webp',
    );
    assert.equal(
      created.heroImageUrl,
      'https://cdn.example.com/blogs/hero.webp',
    );
    assert.equal(created.status, ContentStatus.DRAFT);
  });

  it('requires cardImage, active category, and rolls back CDN files on duplicate slug', async () => {
    const noCardService = createService();
    await assert.rejects(
      () =>
        noCardService.create({
          title: 'Test',
          categoryId: 'cat-1',
          blogDate: '2026-12-10',
          introContent: 'Intro',
        }),
      BadRequestException,
    );

    const missingCatService = createService({
      prisma: { blogCategory: { findFirst: async () => null } },
    });
    await assert.rejects(
      () =>
        missingCatService.create(
          {
            title: 'Test',
            categoryId: 'missing',
            blogDate: '2026-12-10',
            introContent: 'Intro',
          },
          { cardImage: [makeFile('card.webp')] },
        ),
      NotFoundException,
    );

    const deletedUrls: string[] = [];
    const p2002 = new Prisma.PrismaClientKnownRequestError('Duplicate', {
      code: 'P2002',
      clientVersion: '6.0.0',
    });
    const conflictService = createService({
      prisma: {
        blogCategory: { findFirst: async () => ({ id: 'cat-1' }) },
        blog: {
          create: async () => {
            throw p2002;
          },
        },
      },
      cdn: {
        upload: async (file: CdnFile) =>
          `https://cdn.example.com/blogs/${file.originalname}`,
        delete: async (url?: string | null) => {
          if (url) deletedUrls.push(url);
        },
      },
    });

    await assert.rejects(
      () =>
        conflictService.create(
          {
            title: 'Test',
            slug: 'existing-slug',
            categoryId: 'cat-1',
            blogDate: '2026-12-10',
            introContent: 'Intro',
          },
          { cardImage: [makeFile('card.webp')] },
        ),
      ConflictException,
    );
    assert.deepEqual(deletedUrls, ['https://cdn.example.com/blogs/card.webp']);
  });

  it('lists public blogs, fetches by slug with 5 related blogs, paginates admin findAll, and finds deleted', async () => {
    let capturedWhere: Record<string, unknown> | undefined;
    let capturedFindManyArgs: Record<string, unknown> | undefined;
    const rows = [{ id: 'blog-1', title: 'Calm Timber Spaces' }];
    const related = [{ id: 'blog-2', title: 'Smart Storage' }];

    const service = createService({
      prisma: {
        blog: {
          findMany: async (args: { where: Record<string, unknown> }) => {
            capturedWhere = args.where;
            capturedFindManyArgs = args;
            return args.where.id ? related : rows;
          },
          count: async () => 1,
          findFirst: async (args: { where: Record<string, unknown> }) => {
            capturedWhere = args.where;
            return args.where.slug === 'calm-timber' ? rows[0] : null;
          },
        },
      },
    });

    const pub = await service.findAllPublic({
      page: 1,
      limit: 10,
      categoryId: 'cat-1',
      search: 'Timber',
    });
    assert.equal(pub.meta.total, 1);
    assert.equal(capturedWhere?.status, 'published');
    assert.equal(capturedWhere?.categoryId, 'cat-1');

    const bySlug = await service.findPublicBySlug('  CALM-TIMBER  ');
    assert.equal(bySlug.id, 'blog-1');
    assert.deepEqual(bySlug.relatedBlogs, related);
    assert.deepEqual(capturedFindManyArgs?.where, {
      id: { not: 'blog-1' },
      status: 'published',
      deletedAt: null,
      category: { deletedAt: null },
    });
    assert.equal(capturedFindManyArgs?.take, 5);

    await assert.rejects(
      () => service.findPublicBySlug('missing-slug'),
      NotFoundException,
    );

    await service.findDeleted({ page: 1, limit: 10 });
    assert.deepEqual(capturedWhere, { deletedAt: { not: null } });
  });

  it('replaces CDN images on update, soft-deletes on remove, and restores on restore', async () => {
    const deletedUrls: string[] = [];
    let softDeleted = false;
    let restored = false;

    const service = createService({
      prisma: {
        blogCategory: { findFirst: async () => ({ id: 'cat-1' }) },
        blog: {
          findFirst: async (args: { where: Record<string, unknown> }) =>
            args.where.deletedAt === null
              ? {
                  id: 'blog-1',
                  cardImageUrl: 'https://cdn.example.com/blogs/old-card.webp',
                  heroImageUrl: 'https://cdn.example.com/blogs/old-hero.webp',
                  deletedAt: null,
                }
              : { id: 'blog-1', deletedAt: new Date() },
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
          `https://cdn.example.com/blogs/${file.originalname}`,
        delete: async (url?: string | null) => {
          if (url) deletedUrls.push(url);
        },
      },
    });

    const updated = await service.update(
      'blog-1',
      { title: '  Updated Title  ' },
      { cardImage: [makeFile('new-card.webp')] },
    );
    assert.equal(updated.title, 'Updated Title');
    assert.deepEqual(deletedUrls, [
      'https://cdn.example.com/blogs/old-card.webp',
    ]);

    await service.remove('blog-1');
    assert.equal(softDeleted, true);

    const restoredBlog = await service.restore('blog-1');
    assert.equal(restored, true);
    assert.equal(restoredBlog.deletedAt, null);
  });

  it('manages blog content blocks including imageCaption check and CDN cleanup', async () => {
    const deletedUrls: string[] = [];
    let blockDeleted = false;

    const service = createService({
      prisma: {
        blog: {
          findFirst: async () => ({ id: 'blog-1', deletedAt: null }),
        },
        blogContentBlock: {
          create: async (args: { data: Record<string, unknown> }) => ({
            id: 'block-1',
            ...args.data,
          }),
          findFirst: async () => ({
            id: 'block-1',
            blogId: 'blog-1',
            imageUrl: 'https://cdn.example.com/blogs/blocks/old.webp',
            imageCaption: null,
          }),
          update: async (args: {
            where: { id: string };
            data: Record<string, unknown>;
          }) => ({
            id: args.where.id,
            ...args.data,
          }),
          delete: async () => {
            blockDeleted = true;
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
        service.addBlock('blog-1', {
          heading: 'Section 1',
          imageCaption: 'Caption without image',
          content: '<p>Body</p>',
        }),
      BadRequestException,
    );

    const createdBlock = await service.addBlock(
      'blog-1',
      {
        heading: 'Section 1',
        imageCaption: 'Teak joinery',
        content: '<p>Body</p>',
        displayOrder: 1,
      },
      makeFile('block.webp'),
    );
    assert.equal(
      createdBlock.imageUrl,
      'https://cdn.example.com/blogs/blocks/block.webp',
    );
    assert.equal(createdBlock.imageCaption, 'Teak joinery');

    const updatedBlock = await service.updateBlock(
      'blog-1',
      'block-1',
      { heading: 'Updated Section' },
      makeFile('new-block.webp'),
    );
    assert.equal(updatedBlock.heading, 'Updated Section');
    assert.deepEqual(deletedUrls, [
      'https://cdn.example.com/blogs/blocks/old.webp',
    ]);

    await service.removeBlock('blog-1', 'block-1');
    assert.equal(blockDeleted, true);
    assert.deepEqual(deletedUrls, [
      'https://cdn.example.com/blogs/blocks/old.webp',
      'https://cdn.example.com/blogs/blocks/old.webp',
    ]);
  });
});
