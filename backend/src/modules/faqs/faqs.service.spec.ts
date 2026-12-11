import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { ContentStatus as PrismaContentStatus } from '@prisma/client';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { SiteType } from '../../common/enums/site-type.enum';
import { PrismaService } from '../../prisma/prisma.service';
import { FaqsService } from './faqs.service';

describe('FaqsService', () => {
  let service: FaqsService;
  let prisma: {
    $transaction: ReturnType<typeof mock.fn>;
    faq: {
      create: ReturnType<typeof mock.fn>;
      findMany: ReturnType<typeof mock.fn>;
      count: ReturnType<typeof mock.fn>;
      findFirst: ReturnType<typeof mock.fn>;
      update: ReturnType<typeof mock.fn>;
    };
  };

  const faq = {
    id: '22222222-2222-4222-8222-222222222222',
    siteType: SiteType.PREMIUM,
    question: 'How long does a full interior project take?',
    answer: 'Typically 8 to 16 weeks depending on project scope.',
    displayOrder: 1,
    status: PrismaContentStatus.draft,
    createdAt: new Date('2026-12-09T10:00:00.000Z'),
    updatedAt: new Date('2026-12-09T10:00:00.000Z'),
    deletedAt: null,
  };

  beforeEach(async () => {
    prisma = {
      $transaction: mock.fn(async (operations: Promise<unknown>[]) =>
        Promise.all(operations),
      ),
      faq: {
        create: mock.fn(),
        findMany: mock.fn(async () => []),
        count: mock.fn(async () => 0),
        findFirst: mock.fn(),
        update: mock.fn(),
      },
    };

    const moduleRef = await Test.createTestingModule({
      providers: [FaqsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(FaqsService);
  });

  it('creates multiple FAQ rows atomically with sequential displayOrder and shared status', async () => {
    const secondFaq = {
      ...faq,
      id: '33333333-3333-4333-8333-333333333333',
      question: 'What services do you offer?',
      answer: 'End-to-end luxury and modular interiors.',
      displayOrder: 2,
      status: PrismaContentStatus.published,
    };
    const firstFaq = {
      ...faq,
      status: PrismaContentStatus.published,
    };
    prisma.faq.create.mock.mockImplementation(
      async (args: { data: { displayOrder: number } }) =>
        args.data.displayOrder === 1 ? firstFaq : secondFaq,
    );

    const result = await service.create({
      siteType: SiteType.PREMIUM,
      status: ContentStatus.PUBLISHED,
      items: [
        { question: faq.question, answer: faq.answer },
        {
          question: secondFaq.question,
          answer: secondFaq.answer,
        },
      ],
    });

    assert.deepEqual(result, [firstFaq, secondFaq]);
    assert.deepEqual(prisma.faq.create.mock.calls[0].arguments[0], {
      data: {
        siteType: 'premium',
        question: faq.question,
        answer: faq.answer,
        displayOrder: 1,
        status: 'published',
      },
    });
    assert.deepEqual(prisma.faq.create.mock.calls[1].arguments[0], {
      data: {
        siteType: 'premium',
        question: secondFaq.question,
        answer: secondFaq.answer,
        displayOrder: 2,
        status: 'published',
      },
    });
  });

  it('filters public FAQs by siteType, published status, and deletedAt=null', async () => {
    prisma.faq.findMany.mock.mockImplementation(async () => [faq]);

    const result = await service.findAllPublic(SiteType.MODULAR);

    assert.deepEqual(result, [faq]);
    assert.deepEqual(prisma.faq.findMany.mock.calls[0].arguments[0], {
      where: {
        status: 'published',
        deletedAt: null,
        siteType: 'modular',
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
  });

  it('filters and paginates active FAQs with search, siteType, and status', async () => {
    prisma.faq.findMany.mock.mockImplementation(async () => [faq]);
    prisma.faq.count.mock.mockImplementation(async () => 1);

    const result = await service.findAll({
      page: 1,
      limit: 10,
      siteType: SiteType.PREMIUM,
      status: ContentStatus.PUBLISHED,
      search: '  interior  ',
    });

    assert.deepEqual(result, {
      data: [faq],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    });
    assert.deepEqual(prisma.faq.findMany.mock.calls[0].arguments[0], {
      where: {
        siteType: 'premium',
        status: 'published',
        deletedAt: null,
        OR: [
          { question: { contains: 'interior', mode: 'insensitive' } },
          { answer: { contains: 'interior', mode: 'insensitive' } },
        ],
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
      skip: 0,
      take: 10,
    });
  });

  it('throws NotFoundException when an active FAQ is missing', async () => {
    prisma.faq.findFirst.mock.mockImplementation(async () => null);

    await assert.rejects(() => service.findOne(faq.id), NotFoundException);
  });

  it('updates, soft-deletes, and restores an FAQ', async () => {
    const updated = {
      ...faq,
      displayOrder: 3,
      status: PrismaContentStatus.published,
    };
    prisma.faq.findFirst.mock.mockImplementationOnce(async () => faq);
    prisma.faq.update.mock.mockImplementationOnce(async () => updated);

    const updateResult = await service.update(faq.id, {
      displayOrder: 3,
      status: ContentStatus.PUBLISHED,
    });
    assert.deepEqual(updateResult, updated);

    prisma.faq.findFirst.mock.mockImplementationOnce(async () => faq);
    prisma.faq.update.mock.mockImplementationOnce(async () => ({
      ...faq,
      deletedAt: new Date(),
    }));
    await service.remove(faq.id);

    prisma.faq.findFirst.mock.mockImplementationOnce(async () => ({
      ...faq,
      deletedAt: new Date(),
    }));
    prisma.faq.update.mock.mockImplementationOnce(async () => faq);
    assert.deepEqual(await service.restore(faq.id), faq);
  });

  it('throws NotFoundException when restoring a non-deleted FAQ', async () => {
    prisma.faq.findFirst.mock.mockImplementation(async () => null);

    await assert.rejects(() => service.restore(faq.id), NotFoundException);
  });
});
