import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HttpStatus } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';
import { ROLES_KEY } from '../../common/decorators/roles.decorator';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { TeamOverviewController } from './team-overview.controller';
import { TeamOverviewService } from './team-overview.service';

describe('TeamOverviewController', () => {
  it('enforces public/admin metadata and delegates endpoints to TeamOverviewService', async () => {
    const sample = {
      id: '11111111-1111-4111-8111-111111111111',
      heading: 'Meet Our Team',
      description: 'Studio narrative',
      groupImageUrl: 'https://cdn.example.com/team-overview/group.webp',
      highlights: ['15+ Years'],
      status: ContentStatus.PUBLISHED,
      deletedAt: null,
    };
    const paginated = {
      data: [sample],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };

    const calls: string[] = [];
    const service = {
      findPublic: async () => {
        calls.push('findPublic');
        return sample;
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
      updateHighlight: async (id: string, index: number) => {
        calls.push(`updateHighlight:${id}:${index}`);
        return sample;
      },
      restore: async (id: string) => {
        calls.push(`restore:${id}`);
        return sample;
      },
      remove: async (id: string) => {
        calls.push(`remove:${id}`);
      },
    } as unknown as TeamOverviewService;

    const controller = new TeamOverviewController(service);
    const reflector = new Reflector();

    assert.equal(reflector.get(IS_PUBLIC_KEY, controller.findPublic), true);
    for (const handler of [
      controller.create,
      controller.findAll,
      controller.findDeleted,
      controller.findOne,
      controller.update,
      controller.updateHighlight,
      controller.restore,
      controller.remove,
    ]) {
      assert.deepEqual(reflector.get(ROLES_KEY, handler), [UserRole.ADMIN]);
    }

    assert.deepEqual(await controller.findPublic(), {
      statusCode: HttpStatus.OK,
      data: sample,
    });
    assert.deepEqual(await controller.create({ heading: 'Meet Our Team' }), {
      statusCode: HttpStatus.CREATED,
      data: sample,
    });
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
    assert.deepEqual(await controller.update(sample.id, { heading: 'New' }), {
      statusCode: HttpStatus.OK,
      data: sample,
    });
    assert.deepEqual(
      await controller.updateHighlight(sample.id, 2, { title: 'Updated' }),
      {
        statusCode: HttpStatus.OK,
        data: sample,
      },
    );
    assert.deepEqual(await controller.restore(sample.id), {
      statusCode: HttpStatus.OK,
      data: sample,
    });
    assert.deepEqual(await controller.remove(sample.id), {
      statusCode: HttpStatus.OK,
    });

    assert.deepEqual(calls, [
      'findPublic',
      'create',
      'findAll',
      'findDeleted',
      `findOne:${sample.id}`,
      `update:${sample.id}`,
      `updateHighlight:${sample.id}:2`,
      `restore:${sample.id}`,
      `remove:${sample.id}`,
    ]);
  });
});
