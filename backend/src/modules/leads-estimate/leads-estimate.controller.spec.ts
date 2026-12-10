import { HttpStatus } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';
import { ROLES_KEY } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { LeadsEstimateController } from './leads-estimate.controller';
import { LeadsEstimateService } from './leads-estimate.service';

const sampleEstimate = {
  id: '44444444-4444-4444-8444-444444444444',
  fullName: 'John Doe',
  email: 'john@example.com',
  phone: '+919876543210',
  projectType: 'Modular Kitchen & Wardrobes',
  message: 'Looking for a 3BHK modular interior estimate in Bengaluru.',
  status: 'draft',
  createdAt: new Date('2026-12-10T04:20:00.000Z'),
  updatedAt: new Date('2026-12-10T04:20:00.000Z'),
  deletedAt: null,
};

describe('LeadsEstimateController', () => {
  let controller: LeadsEstimateController;
  const reflector = new Reflector();
  let service: {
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
      create: mock.fn(),
      findAll: mock.fn(),
      findDeleted: mock.fn(),
      findOne: mock.fn(),
      update: mock.fn(),
      remove: mock.fn(),
      restore: mock.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [LeadsEstimateController],
      providers: [{ provide: LeadsEstimateService, useValue: service }],
    }).compile();
    controller = module.get<LeadsEstimateController>(LeadsEstimateController);
  });

  it('allows public estimate submissions and restricts management routes to admins', () => {
    assert.equal(reflector.get(IS_PUBLIC_KEY, controller.create), true);
    for (const handler of [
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

  it('creates an estimate lead and returns 201', async () => {
    const dto = {
      fullName: sampleEstimate.fullName,
      email: sampleEstimate.email,
      phone: sampleEstimate.phone,
      projectType: sampleEstimate.projectType,
      message: sampleEstimate.message,
    };
    service.create.mock.mockImplementationOnce(async () => sampleEstimate);

    const response = await controller.create(dto);

    assert.deepEqual(service.create.mock.calls[0].arguments[0], dto);
    assert.deepEqual(response, {
      statusCode: HttpStatus.CREATED,
      data: sampleEstimate,
    });
  });

  it('lists, updates, soft-deletes, and restores estimate leads', async () => {
    const listResult = {
      data: [sampleEstimate],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };
    service.findAll.mock.mockImplementationOnce(async () => listResult);
    assert.deepEqual(await controller.findAll({ page: 1, limit: 20 }), {
      statusCode: HttpStatus.OK,
      ...listResult,
    });

    service.findDeleted.mock.mockImplementationOnce(async () => listResult);
    assert.deepEqual(await controller.findDeleted({ page: 1, limit: 20 }), {
      statusCode: HttpStatus.OK,
      ...listResult,
    });

    const updated = { ...sampleEstimate, fullName: 'Jane Doe' };
    service.update.mock.mockImplementationOnce(async () => updated);
    assert.deepEqual(
      await controller.update(sampleEstimate.id, { fullName: 'Jane Doe' }),
      {
        statusCode: HttpStatus.OK,
        data: updated,
      },
    );

    service.remove.mock.mockImplementationOnce(async () => undefined);
    assert.deepEqual(await controller.remove(sampleEstimate.id), {
      statusCode: HttpStatus.OK,
    });

    service.restore.mock.mockImplementationOnce(async () => sampleEstimate);
    assert.deepEqual(await controller.restore(sampleEstimate.id), {
      statusCode: HttpStatus.OK,
      data: sampleEstimate,
    });
  });
});
