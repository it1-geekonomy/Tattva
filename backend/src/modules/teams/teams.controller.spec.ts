import { HttpStatus } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';
import { ROLES_KEY } from '../../common/decorators/roles.decorator';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { TeamsController } from './teams.controller';
import { TeamsService } from './teams.service';

const sampleMember = {
  id: '33333333-3333-4333-8333-333333333333',
  fullName: 'Aarav Sharma',
  designation: 'Principal Architect',
  teamImageUrl: 'https://cdn.example.com/teams/aarav.webp',
  displayOrder: 1,
  status: ContentStatus.PUBLISHED,
  createdAt: new Date('2026-12-10T04:00:00.000Z'),
  updatedAt: new Date('2026-12-10T04:00:00.000Z'),
  deletedAt: null,
};

describe('TeamsController', () => {
  let controller: TeamsController;
  const reflector = new Reflector();
  let service: {
    findAllPublic: ReturnType<typeof mock.fn>;
    create: ReturnType<typeof mock.fn>;
    findAll: ReturnType<typeof mock.fn>;
    findDeleted: ReturnType<typeof mock.fn>;
    findOne: ReturnType<typeof mock.fn>;
    update: ReturnType<typeof mock.fn>;
    remove: ReturnType<typeof mock.fn>;
    restore: ReturnType<typeof mock.fn>;
  };

  beforeEach(async () => {
    service = {
      findAllPublic: mock.fn(),
      create: mock.fn(),
      findAll: mock.fn(),
      findDeleted: mock.fn(),
      findOne: mock.fn(),
      update: mock.fn(),
      remove: mock.fn(),
      restore: mock.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TeamsController],
      providers: [{ provide: TeamsService, useValue: service }],
    }).compile();
    controller = module.get<TeamsController>(TeamsController);
  });

  it('allows public team reads and restricts management routes to admins', () => {
    assert.equal(reflector.get(IS_PUBLIC_KEY, controller.findAllPublic), true);
    for (const handler of [
      controller.create,
      controller.findAll,
      controller.findDeleted,
      controller.findOne,
      controller.update,
      controller.remove,
      controller.restore,
    ]) {
      assert.deepEqual(reflector.get(ROLES_KEY, handler), [UserRole.ADMIN]);
    }
  });

  it('returns published team members for public endpoint', async () => {
    service.findAllPublic.mock.mockImplementationOnce(async () => [
      sampleMember,
    ]);

    const response = await controller.findAllPublic();
    assert.deepEqual(response, {
      statusCode: HttpStatus.OK,
      data: [sampleMember],
    });
  });

  it('creates, lists, updates, soft-deletes, and restores a team member', async () => {
    const dto = {
      fullName: sampleMember.fullName,
      designation: sampleMember.designation,
    };
    const file = {
      originalname: 'aarav.webp',
      mimetype: 'image/webp',
      buffer: Buffer.from('img'),
      size: 3,
    };

    service.create.mock.mockImplementationOnce(async () => sampleMember);
    assert.deepEqual(await controller.create(dto, file), {
      statusCode: HttpStatus.CREATED,
      data: sampleMember,
    });

    const listResult = {
      data: [sampleMember],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };
    service.findAll.mock.mockImplementationOnce(async () => listResult);
    assert.deepEqual(await controller.findAll({ page: 1, limit: 20 }), {
      statusCode: HttpStatus.OK,
      ...listResult,
    });

    const updated = { ...sampleMember, displayOrder: 2 };
    service.update.mock.mockImplementationOnce(async () => updated);
    assert.deepEqual(
      await controller.update(sampleMember.id, { displayOrder: 2 }),
      {
        statusCode: HttpStatus.OK,
        data: updated,
      },
    );

    service.remove.mock.mockImplementationOnce(async () => undefined);
    assert.deepEqual(await controller.remove(sampleMember.id), {
      statusCode: HttpStatus.OK,
    });

    service.restore.mock.mockImplementationOnce(async () => sampleMember);
    assert.deepEqual(await controller.restore(sampleMember.id), {
      statusCode: HttpStatus.OK,
      data: sampleMember,
    });
  });
});
