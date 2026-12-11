import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HttpStatus } from '@nestjs/common';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { BlogsController } from './blogs.controller';
import { BlogsService } from './blogs.service';

describe('BlogsController', () => {
  it('delegates public, blog CRUD, trash/restore, and block routes to BlogsService', async () => {
    const blogId = '11111111-1111-4111-8111-111111111111';
    const blockId = '22222222-2222-4222-8222-222222222222';
    const sampleBlog = {
      id: blogId,
      title: 'Calm Timber Spaces',
      slug: 'calm-timber-spaces',
      status: ContentStatus.PUBLISHED,
    };
    const sampleBlock = {
      id: blockId,
      blogId,
      heading: 'Section 1',
      content: '<p>Body</p>',
      displayOrder: 1,
    };
    const paginated = {
      data: [sampleBlog],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };

    const calls: string[] = [];
    const service = {
      findAllPublic: async () => {
        calls.push('findAllPublic');
        return paginated;
      },
      findPublicBySlug: async (slug: string) => {
        calls.push(`findPublicBySlug:${slug}`);
        return sampleBlog;
      },
      create: async () => {
        calls.push('create');
        return sampleBlog;
      },
      findAll: async () => {
        calls.push('findAll');
        return paginated;
      },
      findDeleted: async () => {
        calls.push('findDeleted');
        return paginated;
      },
      findOne: async (id: string) => {
        calls.push(`findOne:${id}`);
        return sampleBlog;
      },
      update: async (id: string) => {
        calls.push(`update:${id}`);
        return sampleBlog;
      },
      restore: async (id: string) => {
        calls.push(`restore:${id}`);
        return sampleBlog;
      },
      remove: async (id: string) => {
        calls.push(`remove:${id}`);
      },
      addBlock: async (id: string) => {
        calls.push(`addBlock:${id}`);
        return sampleBlock;
      },
      updateBlock: async (id: string, bId: string) => {
        calls.push(`updateBlock:${id}:${bId}`);
        return sampleBlock;
      },
      removeBlock: async (id: string, bId: string) => {
        calls.push(`removeBlock:${id}:${bId}`);
      },
    } as unknown as BlogsService;

    const controller = new BlogsController(service);

    assert.deepEqual(await controller.findAllPublic({}), {
      statusCode: HttpStatus.OK,
      ...paginated,
    });
    assert.deepEqual(await controller.findPublicBySlug('calm-timber-spaces'), {
      statusCode: HttpStatus.OK,
      data: sampleBlog,
    });
    assert.deepEqual(
      await controller.create({
        title: 'Calm Timber Spaces',
        categoryId: '33333333-3333-4333-8333-333333333333',
        blogDate: '2026-12-10',
        introContent: 'Opening paragraph.',
      }),
      { statusCode: HttpStatus.CREATED, data: sampleBlog },
    );
    assert.deepEqual(await controller.findAll({}), {
      statusCode: HttpStatus.OK,
      ...paginated,
    });
    assert.deepEqual(await controller.findDeleted({}), {
      statusCode: HttpStatus.OK,
      ...paginated,
    });
    assert.deepEqual(await controller.findOne(blogId), {
      statusCode: HttpStatus.OK,
      data: sampleBlog,
    });
    assert.deepEqual(await controller.update(blogId, { title: 'Updated' }), {
      statusCode: HttpStatus.OK,
      data: sampleBlog,
    });
    assert.deepEqual(await controller.restore(blogId), {
      statusCode: HttpStatus.OK,
      data: sampleBlog,
    });
    assert.deepEqual(await controller.remove(blogId), {
      statusCode: HttpStatus.OK,
    });
    assert.deepEqual(
      await controller.addBlock(blogId, {
        heading: 'Section 1',
        content: '<p>Body</p>',
      }),
      { statusCode: HttpStatus.CREATED, data: sampleBlock },
    );
    assert.deepEqual(
      await controller.updateBlock(blogId, blockId, { heading: 'Updated' }),
      { statusCode: HttpStatus.OK, data: sampleBlock },
    );
    assert.deepEqual(await controller.removeBlock(blogId, blockId), {
      statusCode: HttpStatus.OK,
    });

    assert.deepEqual(calls, [
      'findAllPublic',
      'findPublicBySlug:calm-timber-spaces',
      'create',
      'findAll',
      'findDeleted',
      `findOne:${blogId}`,
      `update:${blogId}`,
      `restore:${blogId}`,
      `remove:${blogId}`,
      `addBlock:${blogId}`,
      `updateBlock:${blogId}:${blockId}`,
      `removeBlock:${blogId}:${blockId}`,
    ]);
  });
});
