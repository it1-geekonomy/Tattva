import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { ContentStatus as PrismaContentStatus } from '@prisma/client';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { PrismaService } from '../../prisma/prisma.service';
import { LeadsEstimateService } from './leads-estimate.service';

describe('LeadsEstimateService', () => {
  let service: LeadsEstimateService;
  let prisma: {
    $transaction: ReturnType<typeof mock.fn>;
    leadsEstimate: {
      create: ReturnType<typeof mock.fn>;
      findMany: ReturnType<typeof mock.fn>;
      count: ReturnType<typeof mock.fn>;
      findFirst: ReturnType<typeof mock.fn>;
      update: ReturnType<typeof mock.fn>;
    };
  };

  const lead = {
    id: '44444444-4444-4444-8444-444444444444',
    fullName: 'John Doe',
    email: 'john@example.com',
    phone: '+919876543210',
    projectType: 'Modular Kitchen & Wardrobes',
    message: 'Looking for a 3BHK modular interior estimate in Bengaluru.',
    status: PrismaContentStatus.draft,
    createdAt: new Date('2026-12-10T04:20:00.000Z'),
    updatedAt: new Date('2026-12-10T04:20:00.000Z'),
    deletedAt: null,
  };

  beforeEach(async () => {
    prisma = {
      $transaction: mock.fn(async (operations: Promise<unknown>[]) =>
        Promise.all(operations),
      ),
      leadsEstimate: {
        create: mock.fn(),
        findMany: mock.fn(async () => []),
        count: mock.fn(async () => 0),
        findFirst: mock.fn(),
        update: mock.fn(),
      },
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        LeadsEstimateService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = moduleRef.get(LeadsEstimateService);
  });

  it('creates an estimate lead and normalizes the email address', async () => {
    prisma.leadsEstimate.create.mock.mockImplementation(async () => lead);

    const result = await service.create({
      fullName: lead.fullName,
      email: 'JOHN@EXAMPLE.COM',
      phone: lead.phone,
      projectType: lead.projectType,
      message: lead.message,
    });

    assert.deepEqual(result, lead);
    assert.deepEqual(prisma.leadsEstimate.create.mock.calls[0].arguments[0], {
      data: {
        fullName: lead.fullName,
        email: lead.email,
        phone: lead.phone,
        projectType: lead.projectType,
        message: lead.message,
      },
    });
  });

  it('filters and paginates active estimate leads with status, projectType, and trimmed search', async () => {
    prisma.leadsEstimate.findMany.mock.mockImplementation(async () => [lead]);
    prisma.leadsEstimate.count.mock.mockImplementation(async () => 12);

    const result = await service.findAll({
      page: 2,
      limit: 5,
      status: ContentStatus.DRAFT,
      projectType: '  Kitchen ',
      search: '  John  ',
    });

    assert.deepEqual(result, {
      data: [lead],
      meta: { total: 12, page: 2, limit: 5, totalPages: 3 },
    });
    assert.deepEqual(prisma.leadsEstimate.findMany.mock.calls[0].arguments[0], {
      where: {
        status: 'draft',
        projectType: { contains: 'Kitchen', mode: 'insensitive' },
        deletedAt: null,
        OR: [
          { fullName: { contains: 'John', mode: 'insensitive' } },
          { email: { contains: 'John', mode: 'insensitive' } },
          { phone: { contains: 'John', mode: 'insensitive' } },
          { projectType: { contains: 'John', mode: 'insensitive' } },
          { message: { contains: 'John', mode: 'insensitive' } },
        ],
      },
      orderBy: [{ createdAt: 'desc' }],
      skip: 5,
      take: 5,
    });
  });

  it('throws NotFoundException when an active estimate lead is missing', async () => {
    prisma.leadsEstimate.findFirst.mock.mockImplementation(async () => null);

    await assert.rejects(() => service.findOne(lead.id), NotFoundException);
  });

  it('updates, soft-deletes, and restores an estimate lead', async () => {
    const updated = {
      ...lead,
      fullName: 'Jane Doe',
      status: PrismaContentStatus.published,
    };
    prisma.leadsEstimate.findFirst.mock.mockImplementationOnce(
      async () => lead,
    );
    prisma.leadsEstimate.update.mock.mockImplementationOnce(
      async () => updated,
    );

    const updateResult = await service.update(lead.id, {
      fullName: 'Jane Doe',
      status: ContentStatus.PUBLISHED,
    });
    assert.deepEqual(updateResult, updated);

    prisma.leadsEstimate.findFirst.mock.mockImplementationOnce(
      async () => lead,
    );
    prisma.leadsEstimate.update.mock.mockImplementationOnce(async () => ({
      ...lead,
      deletedAt: new Date(),
    }));
    await service.remove(lead.id);

    prisma.leadsEstimate.findFirst.mock.mockImplementationOnce(async () => ({
      ...lead,
      deletedAt: new Date(),
    }));
    prisma.leadsEstimate.update.mock.mockImplementationOnce(async () => lead);
    assert.deepEqual(await service.restore(lead.id), lead);
  });

  it('throws NotFoundException when restoring a non-deleted estimate lead', async () => {
    prisma.leadsEstimate.findFirst.mock.mockImplementation(async () => null);

    await assert.rejects(() => service.restore(lead.id), NotFoundException);
    assert.equal(prisma.leadsEstimate.update.mock.callCount(), 0);
  });
});
