import { HttpStatus } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';
import { ROLES_KEY } from '../../common/decorators/roles.decorator';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { SiteType } from '../../common/enums/site-type.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { FaqsController } from './faqs.controller';
import { FaqsService } from './faqs.service';

const sampleFaq = {
  id: '22222222-2222-4222-8222-222222222222',
  siteType: SiteType.PREMIUM,
  question: 'How long does a full interior project take?',
  answer: 'Typically 8 to 16 weeks depending on project scope.',
  displayOrder: 1,
  status: ContentStatus.PUBLISHED,
  createdAt: new Date('2026-12-09T10:00:00.000Z'),
  updatedAt: new Date('2026-12-09T10:00:00.000Z'),
  deletedAt: null,
};

describe('FaqsController', () => {
  let controller: FaqsController;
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
      controllers: [FaqsController],
      providers: [{ provide: FaqsService, useValue: service }],
    }).compile();
    controller = module.get<FaqsController>(FaqsController);
  });

  it('allows public FAQ reads and restricts management routes to admins', () => {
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

  it('returns published FAQs for public endpoint', async () => {
    service.findAllPublic.mock.mockImplementationOnce(async () => [sampleFaq]);

    const response = await controller.findAllPublic({
      siteType: SiteType.PREMIUM,
    });

    assert.equal(
      service.findAllPublic.mock.calls[0].arguments[0],
      SiteType.PREMIUM,
    );
    assert.deepEqual(response, {
      statusCode: HttpStatus.OK,
      data: [sampleFaq],
    });
  });

  it('creates FAQs and returns 201', async () => {
    const dto = {
      siteType: SiteType.PREMIUM,
      status: ContentStatus.PUBLISHED,
      items: [
        {
          question: sampleFaq.question,
          answer: sampleFaq.answer,
          displayOrder: 1,
        },
      ],
    };
    service.create.mock.mockImplementationOnce(async () => [sampleFaq]);

    const response = await controller.create(dto);

    assert.deepEqual(service.create.mock.calls[0].arguments[0], dto);
    assert.deepEqual(response, {
      statusCode: HttpStatus.CREATED,
      data: [sampleFaq],
    });
  });

  it('lists FAQs using supplied query filters', async () => {
    const query = { page: 1, limit: 10, siteType: SiteType.PREMIUM };
    const result = {
      data: [sampleFaq],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    };
    service.findAll.mock.mockImplementationOnce(async () => result);

    const response = await controller.findAll(query);

    assert.deepEqual(service.findAll.mock.calls[0].arguments[0], query);
    assert.deepEqual(response, { statusCode: HttpStatus.OK, ...result });
  });

  it('updates, soft-deletes, and restores an FAQ', async () => {
    const updated = { ...sampleFaq, displayOrder: 2 };
    service.update.mock.mockImplementationOnce(async () => updated);
    assert.deepEqual(
      await controller.update(sampleFaq.id, { displayOrder: 2 }),
      {
        statusCode: HttpStatus.OK,
        data: updated,
      },
    );

    service.remove.mock.mockImplementationOnce(async () => undefined);
    assert.deepEqual(await controller.remove(sampleFaq.id), {
      statusCode: HttpStatus.OK,
    });

    service.restore.mock.mockImplementationOnce(async () => sampleFaq);
    assert.deepEqual(await controller.restore(sampleFaq.id), {
      statusCode: HttpStatus.OK,
      data: sampleFaq,
    });
  });
});
