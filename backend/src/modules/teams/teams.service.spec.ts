import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { ContentStatus as PrismaContentStatus } from '@prisma/client';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { CdnFile, CdnService } from '../../common/storage/cdn.service';
import { PrismaService } from '../../prisma/prisma.service';
import { TeamsService } from './teams.service';

describe('TeamsService', () => {
  let service: TeamsService;
  let prisma: {
    $transaction: ReturnType<typeof mock.fn>;
    team: {
      create: ReturnType<typeof mock.fn>;
      findMany: ReturnType<typeof mock.fn>;
      count: ReturnType<typeof mock.fn>;
      findFirst: ReturnType<typeof mock.fn>;
      update: ReturnType<typeof mock.fn>;
    };
  };
  let cdn: {
    upload: ReturnType<typeof mock.fn>;
    delete: ReturnType<typeof mock.fn>;
  };

  const member = {
    id: '33333333-3333-4333-8333-333333333333',
    fullName: 'Aarav Sharma',
    designation: 'Principal Architect',
    teamImageUrl: 'https://cdn.example.com/teams/aarav.webp',
    displayOrder: 1,
    status: PrismaContentStatus.draft,
    createdAt: new Date('2026-12-10T04:00:00.000Z'),
    updatedAt: new Date('2026-12-10T04:00:00.000Z'),
    deletedAt: null,
  };

  const file: CdnFile = {
    originalname: 'aarav.webp',
    mimetype: 'image/webp',
    buffer: Buffer.from('img'),
    size: 3,
  };

  beforeEach(async () => {
    prisma = {
      $transaction: mock.fn(async (operations: Promise<unknown>[]) =>
        Promise.all(operations),
      ),
      team: {
        create: mock.fn(),
        findMany: mock.fn(async () => []),
        count: mock.fn(async () => 0),
        findFirst: mock.fn(),
        update: mock.fn(),
      },
    };
    cdn = {
      upload: mock.fn(async () => member.teamImageUrl),
      delete: mock.fn(async () => undefined),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        TeamsService,
        { provide: PrismaService, useValue: prisma },
        { provide: CdnService, useValue: cdn },
      ],
    }).compile();
    service = moduleRef.get(TeamsService);
  });

  it('creates a team member from an uploaded image file', async () => {
    prisma.team.create.mock.mockImplementation(async () => member);

    const result = await service.create(
      {
        fullName: member.fullName,
        designation: member.designation,
      },
      file,
    );

    assert.deepEqual(result, member);
    assert.deepEqual(cdn.upload.mock.calls[0].arguments, [
      file,
      'teams',
      'image',
    ]);
    assert.deepEqual(prisma.team.create.mock.calls[0].arguments[0], {
      data: {
        fullName: member.fullName,
        designation: member.designation,
        teamImageUrl: member.teamImageUrl,
        displayOrder: 1,
        status: 'draft',
      },
    });
  });

  it('throws BadRequestException when image file is missing on create', async () => {
    await assert.rejects(
      () =>
        service.create({
          fullName: member.fullName,
          designation: member.designation,
        }),
      BadRequestException,
    );
  });

  it('cleans up uploaded CDN image if Prisma create fails', async () => {
    prisma.team.create.mock.mockImplementation(async () => {
      throw new Error('db error');
    });

    await assert.rejects(
      () =>
        service.create(
          { fullName: member.fullName, designation: member.designation },
          file,
        ),
      /db error/,
    );
    assert.equal(cdn.delete.mock.calls[0].arguments[0], member.teamImageUrl);
  });

  it('lists published non-deleted team members for public endpoint', async () => {
    prisma.team.findMany.mock.mockImplementation(async () => [member]);

    const result = await service.findAllPublic();
    assert.deepEqual(result, [member]);
    assert.deepEqual(prisma.team.findMany.mock.calls[0].arguments[0], {
      where: { status: 'published', deletedAt: null },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
  });

  it('filters and paginates active team members with search and status', async () => {
    prisma.team.findMany.mock.mockImplementation(async () => [member]);
    prisma.team.count.mock.mockImplementation(async () => 1);

    const result = await service.findAll({
      page: 1,
      limit: 10,
      status: ContentStatus.PUBLISHED,
      search: '  Architect  ',
    });

    assert.deepEqual(result, {
      data: [member],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    });
    assert.deepEqual(prisma.team.findMany.mock.calls[0].arguments[0], {
      where: {
        status: 'published',
        deletedAt: null,
        OR: [
          { fullName: { contains: 'Architect', mode: 'insensitive' } },
          { designation: { contains: 'Architect', mode: 'insensitive' } },
        ],
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
      skip: 0,
      take: 10,
    });
  });

  it('throws NotFoundException when an active team member is missing', async () => {
    prisma.team.findFirst.mock.mockImplementation(async () => null);
    await assert.rejects(() => service.findOne(member.id), NotFoundException);
  });

  it('replaces CDN image on update, soft-deletes on remove, and restores on restore', async () => {
    const newUrl = 'https://cdn.example.com/teams/new.webp';
    cdn.upload.mock.mockImplementationOnce(async () => newUrl);
    prisma.team.findFirst.mock.mockImplementationOnce(async () => member);
    prisma.team.update.mock.mockImplementationOnce(async () => ({
      ...member,
      teamImageUrl: newUrl,
      status: PrismaContentStatus.published,
    }));

    const updated = await service.update(
      member.id,
      { status: ContentStatus.PUBLISHED },
      file,
    );
    assert.equal(updated.teamImageUrl, newUrl);
    assert.equal(cdn.delete.mock.calls[0].arguments[0], member.teamImageUrl);

    prisma.team.findFirst.mock.mockImplementationOnce(async () => member);
    prisma.team.update.mock.mockImplementationOnce(async () => ({
      ...member,
      deletedAt: new Date(),
    }));
    await service.remove(member.id);

    prisma.team.findFirst.mock.mockImplementationOnce(async () => ({
      ...member,
      deletedAt: new Date(),
    }));
    prisma.team.update.mock.mockImplementationOnce(async () => member);
    assert.deepEqual(await service.restore(member.id), member);
  });
});
