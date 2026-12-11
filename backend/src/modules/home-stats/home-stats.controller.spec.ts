import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HttpStatus } from '@nestjs/common';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { HomeStatType } from '../../common/enums/home-stat-type.enum';
import { HomeStatsController } from './home-stats.controller';
import { HomeStatsService } from './home-stats.service';

describe('HomeStatsController', () => {
  it('delegates CRUD, public, trash, and restore endpoints to HomeStatsService', async () => {
    const sampleStat = {
      id: '11111111-1111-4111-8111-111111111111',
      type: HomeStatType.HOME,
      statValue: '250+',
      label: 'Projects Delivered',
      description: 'Completed across residential and commercial spaces.',
      displayOrder: 1,
      status: ContentStatus.PUBLISHED,
      deletedAt: null,
    };
    const paginated = {
      data: [sampleStat],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };

    const calls: string[] = [];
    const mockService = {
      create: async () => {
        calls.push('create');
        return sampleStat;
      },
      findAll: async () => {
        calls.push('findAll');
        return paginated;
      },
      findPublic: async (type?: HomeStatType) => {
        calls.push(`findPublic:${type ?? 'all'}`);
        return [sampleStat];
      },
      findDeleted: async () => {
        calls.push('findDeleted');
        return paginated;
      },
      findOne: async (id: string) => {
        calls.push(`findOne:${id}`);
        return sampleStat;
      },
      update: async (id: string) => {
        calls.push(`update:${id}`);
        return sampleStat;
      },
      remove: async (id: string) => {
        calls.push(`remove:${id}`);
      },
      restore: async (id: string) => {
        calls.push(`restore:${id}`);
        return sampleStat;
      },
    } as unknown as HomeStatsService;

    const controller = new HomeStatsController(mockService);

    assert.deepEqual(
      await controller.create({
        statValue: '250+',
        label: 'Projects Delivered',
      }),
      { statusCode: HttpStatus.CREATED, data: sampleStat },
    );

    assert.deepEqual(await controller.findAll({}), paginated);

    assert.deepEqual(
      await controller.findPublic({ type: HomeStatType.ABOUT }),
      {
        statusCode: HttpStatus.OK,
        data: [sampleStat],
      },
    );

    assert.deepEqual(await controller.findDeleted({}), paginated);

    assert.deepEqual(await controller.findOne(sampleStat.id), {
      statusCode: HttpStatus.OK,
      data: sampleStat,
    });

    assert.deepEqual(
      await controller.update(sampleStat.id, { statValue: '300+' }),
      { statusCode: HttpStatus.OK, data: sampleStat },
    );

    assert.deepEqual(await controller.remove(sampleStat.id), {
      statusCode: HttpStatus.OK,
    });

    assert.deepEqual(await controller.restore(sampleStat.id), {
      statusCode: HttpStatus.OK,
      data: sampleStat,
    });

    assert.deepEqual(calls, [
      'create',
      'findAll',
      'findPublic:about',
      'findDeleted',
      `findOne:${sampleStat.id}`,
      `update:${sampleStat.id}`,
      `remove:${sampleStat.id}`,
      `restore:${sampleStat.id}`,
    ]);
  });
});
