import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { EstimateFormType as PrismaEstimateFormType } from '@prisma/client';
import { EstimateFormType } from '../../common/enums/estimate-form-type.enum';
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
      delete: ReturnType<typeof mock.fn>;
    };
  };

  const lead = {
    id: '44444444-4444-4444-8444-444444444444',
    formType: PrismaEstimateFormType.NORMAL,
    fullName: 'John Doe',
    email: 'john@example.com',
    phone: '+919876543210',
    projectType: 'Modular Kitchen & Wardrobes',
    message: 'Looking for a 3BHK modular interior estimate in Bengaluru.',
    projectLocation: 'Bengaluru',
    propertyType: 'Apartment',
    approximateBudget: 2500000,
    areasRequired: ['Living room', 'Kitchen'],
    preferredTimeline: 'Within 3 months',
    additionalRequirements: 'Include premium finishes.',
    createdAt: new Date('2026-12-10T04:20:00.000Z'),
    updatedAt: new Date('2026-12-10T04:20:00.000Z'),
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
        delete: mock.fn(),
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
      formType: EstimateFormType.NORMAL,
      fullName: lead.fullName,
      email: 'JOHN@EXAMPLE.COM',
      phone: lead.phone,
      projectType: lead.projectType,
      message: lead.message,
      projectLocation: lead.projectLocation,
      propertyType: lead.propertyType,
      approximateBudget: lead.approximateBudget,
      areasRequired: lead.areasRequired,
      preferredTimeline: lead.preferredTimeline,
      additionalRequirements: lead.additionalRequirements,
    });

    assert.deepEqual(result, lead);
    assert.deepEqual(prisma.leadsEstimate.create.mock.calls[0].arguments[0], {
      data: {
        formType: 'NORMAL',
        fullName: lead.fullName,
        email: lead.email,
        phone: lead.phone,
        projectType: lead.projectType,
        message: lead.message,
        projectLocation: lead.projectLocation,
        propertyType: lead.propertyType,
        approximateBudget: lead.approximateBudget,
        areasRequired: lead.areasRequired,
        preferredTimeline: lead.preferredTimeline,
        additionalRequirements: lead.additionalRequirements,
      },
    });
  });

  it('filters and paginates estimate leads with formType, projectType, and trimmed search', async () => {
    prisma.leadsEstimate.findMany.mock.mockImplementation(async () => [lead]);
    prisma.leadsEstimate.count.mock.mockImplementation(async () => 12);

    const result = await service.findAll({
      page: 2,
      limit: 5,
      formType: EstimateFormType.DETAILED,
      projectType: '  Kitchen ',
      search: '  John  ',
    });

    assert.deepEqual(result, {
      data: [lead],
      meta: { total: 12, page: 2, limit: 5, totalPages: 3 },
    });
    assert.deepEqual(prisma.leadsEstimate.findMany.mock.calls[0].arguments[0], {
      where: {
        deletedAt: null,
        formType: 'DETAILED',
        projectType: { contains: 'Kitchen', mode: 'insensitive' },
        OR: [
          { fullName: { contains: 'John', mode: 'insensitive' } },
          { email: { contains: 'John', mode: 'insensitive' } },
          { phone: { contains: 'John', mode: 'insensitive' } },
          { projectType: { contains: 'John', mode: 'insensitive' } },
          { message: { contains: 'John', mode: 'insensitive' } },
          { projectLocation: { contains: 'John', mode: 'insensitive' } },
          { propertyType: { contains: 'John', mode: 'insensitive' } },
          { preferredTimeline: { contains: 'John', mode: 'insensitive' } },
          { additionalRequirements: { contains: 'John', mode: 'insensitive' } },
        ],
      },
      orderBy: [{ createdAt: 'desc' }],
      select: {
        id: true,
        formType: true,
        fullName: true,
        email: true,
        phone: true,
        projectType: true,
        projectLocation: true,
        createdAt: true,
        deletedAt: true,
      },
      skip: 5,
      take: 5,
    });
  });

  it('throws NotFoundException when an estimate lead is missing', async () => {
    prisma.leadsEstimate.findFirst.mock.mockImplementation(async () => null);

    await assert.rejects(() => service.findOne(lead.id), NotFoundException);
  });

  it('updates, soft-deletes, and restores an estimate lead', async () => {
    const updated = {
      ...lead,
      fullName: 'Jane Doe',
      formType: PrismaEstimateFormType.DETAILED,
    };
    prisma.leadsEstimate.findFirst.mock.mockImplementationOnce(
      async () => lead,
    );
    prisma.leadsEstimate.update.mock.mockImplementationOnce(
      async () => updated,
    );

    const updateResult = await service.update(lead.id, {
      fullName: 'Jane Doe',
      formType: EstimateFormType.DETAILED,
    });
    assert.deepEqual(updateResult, updated);

    prisma.leadsEstimate.findFirst.mock.mockImplementationOnce(async () => lead);
    prisma.leadsEstimate.update.mock.mockImplementationOnce(async () => ({
      ...lead,
      deletedAt: new Date(),
    }));
    await service.remove(lead.id);
    assert.equal(prisma.leadsEstimate.update.mock.callCount(), 2);

    prisma.leadsEstimate.findFirst.mock.mockImplementationOnce(async () => ({
      ...lead,
      deletedAt: new Date(),
    }));
    prisma.leadsEstimate.update.mock.mockImplementationOnce(async () => lead);
    const restored = await service.restore(lead.id);
    assert.deepEqual(restored, lead);
  });
});
