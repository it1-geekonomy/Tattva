import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HttpStatus } from '@nestjs/common';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { BlogCategoriesController } from './blog-categories.controller';
import { BlogCategoriesService } from './blog-categories.service';

describe('BlogCategoriesController', () => {
  it('delegates public, CRUD, trash, and restore endpoints to BlogCategoriesService', async () => {
    const sample = {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Interior Architecture',
      status: ContentStatus.PUBLISHED,
      deletedAt: null,
    };
    const paginated = {
      data: [sample],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };

    const calls: string[] = [];
    const service = {
      findAllPublic: async () => {
        calls.push('findAllPublic');
        return [sample];
      },
      create: async () => {
        calls.push('create');
        return sample;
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
        return sample;
      },
      update: async (id: string) => {
        calls.push(`update:${id}`);
        return sample;
      },
      restore: async (id: string) => {
        calls.push(`restore:${id}`);
        return sample;
      },
      remove: async (id: string) => {
        calls.push(`remove:${id}`);
      },
    } as unknown as BlogCategoriesService;

    const controller = new BlogCategoriesController(service);

    assert.deepEqual(await controller.findAllPublic(), {
      statusCode: HttpStatus.OK,
      data: [sample],
    });
    assert.deepEqual(
      await controller.create({ name: 'Interior Architecture' }),
      { statusCode: HttpStatus.CREATED, data: sample },
    );
    assert.deepEqual(await controller.findAll({}), {
      statusCode: HttpStatus.OK,
      ...paginated,
    });
    assert.deepEqual(await controller.findDeleted({}), {
      statusCode: HttpStatus.OK,
      ...paginated,
    });
    assert.deepEqual(await controller.findOne(sample.id), {
      statusCode: HttpStatus.OK,
      data: sample,
    });
    assert.deepEqual(await controller.update(sample.id, { name: 'Updated' }), {
      statusCode: HttpStatus.OK,
      data: sample,
    });
    assert.deepEqual(await controller.restore(sample.id), {
      statusCode: HttpStatus.OK,
      data: sample,
    });
    assert.deepEqual(await controller.remove(sample.id), {
      statusCode: HttpStatus.OK,
    });

    assert.deepEqual(calls, [
      'findAllPublic',
      'create',
      'findAll',
      'findDeleted',
      `findOne:${sample.id}`,
      `update:${sample.id}`,
      `restore:${sample.id}`,
      `remove:${sample.id}`,
    ]);
  });
});
