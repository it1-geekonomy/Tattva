import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { LegalDocumentType } from '../../common/enums/legal-document-type.enum';
import { PrismaService } from '../../prisma/prisma.service';
import { LegalDocumentsService } from './legal-documents.service';

function createService(overrides?: { prisma?: Record<string, unknown> }) {
  const prisma = {
    legalDocument: {
      create: async (args: { data: Record<string, unknown> }) => ({
        id: 'doc-1',
        deletedAt: null,
        ...args.data,
      }),
      findMany: async () => [],
      count: async () => 0,
      findFirst: async () => null,
      findUnique: async () => null,
      update: async (args: {
        where: { id: string };
        data: Record<string, unknown>;
      }) => ({
        id: args.where.id,
        ...args.data,
      }),
    },
    $transaction: async (ops: Promise<unknown>[]) => Promise.all(ops),
    ...overrides?.prisma,
  } as unknown as PrismaService;

  return new LegalDocumentsService(prisma);
}

describe('LegalDocumentsService', () => {
  it('creates a draft legal document by default and trims the title', async () => {
    const service = createService();

    const result = await service.create({
      type: LegalDocumentType.TERMS_AND_CONDITIONS,
      title: '  Terms and Conditions  ',
      content: '<p>Content</p>',
    });

    assert.equal(result.type, LegalDocumentType.TERMS_AND_CONDITIONS);
    assert.equal(result.title, 'Terms and Conditions');
    assert.equal(result.content, '<p>Content</p>');
    assert.equal(result.status, ContentStatus.DRAFT);
  });

  it('prevents creating a second published document of the same type', async () => {
    const service = createService({
      prisma: {
        legalDocument: {
          findFirst: async () => ({ id: 'existing-published-id' }),
        },
      },
    });

    await assert.rejects(
      () =>
        service.create({
          type: LegalDocumentType.PRIVACY_POLICY,
          title: 'Privacy Policy v2',
          content: '<p>New</p>',
          status: ContentStatus.PUBLISHED,
        }),
      ConflictException,
    );
  });

  it('maps Prisma P2002 unique constraint error to ConflictException on create', async () => {
    const p2002 = new Prisma.PrismaClientKnownRequestError('Unique failed', {
      code: 'P2002',
      clientVersion: '6.0.0',
    });

    const service = createService({
      prisma: {
        legalDocument: {
          findFirst: async () => null,
          create: async () => {
            throw p2002;
          },
        },
      },
    });

    await assert.rejects(
      () =>
        service.create({
          type: LegalDocumentType.PRIVACY_POLICY,
          title: 'Privacy Policy',
          content: '<p>Policy</p>',
          status: ContentStatus.PUBLISHED,
        }),
      ConflictException,
    );
  });

  it('returns paginated results from findAll with filters, includeDeleted, and findDeleted', async () => {
    const rows = [
      {
        id: 'doc-1',
        type: LegalDocumentType.PRIVACY_POLICY,
        title: 'Privacy Policy',
        content: '<p>Privacy</p>',
        status: ContentStatus.PUBLISHED,
        deletedAt: null,
      },
    ];
    let capturedWhere: Record<string, unknown> | undefined;
    let capturedOrderBy: unknown;

    const service = createService({
      prisma: {
        legalDocument: {
          findMany: async (args: {
            where: Record<string, unknown>;
            orderBy: unknown;
          }) => {
            capturedWhere = args.where;
            capturedOrderBy = args.orderBy;
            return rows;
          },
          count: async () => 1,
        },
      },
    });

    const active = await service.findAll({
      page: 1,
      limit: 10,
      type: LegalDocumentType.PRIVACY_POLICY,
      status: ContentStatus.PUBLISHED,
      search: 'Privacy',
    });

    assert.deepEqual(capturedWhere, {
      deletedAt: null,
      type: 'privacy_policy',
      status: 'published',
      OR: [
        { title: { contains: 'Privacy', mode: 'insensitive' } },
        { content: { contains: 'Privacy', mode: 'insensitive' } },
      ],
    });
    assert.deepEqual(capturedOrderBy, [{ updatedAt: 'desc' }]);
    assert.deepEqual(active.data, rows);
    assert.deepEqual(active.meta, {
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    });

    await service.findAll({ page: 1, limit: 10, includeDeleted: true });
    assert.deepEqual(capturedWhere, {});

    await service.findDeleted({ page: 1, limit: 10 });
    assert.deepEqual(capturedWhere, { deletedAt: { not: null } });
    assert.deepEqual(capturedOrderBy, [
      { deletedAt: 'desc' },
      { createdAt: 'desc' },
    ]);
  });

  it('queries published document by type with published status and deletedAt=null', async () => {
    let capturedArgs: Record<string, unknown> | undefined;
    const service = createService({
      prisma: {
        legalDocument: {
          findFirst: async (args: Record<string, unknown>) => {
            capturedArgs = args;
            return null;
          },
        },
      },
    });

    await service.findPublished(LegalDocumentType.TERMS_AND_CONDITIONS);
    assert.deepEqual(capturedArgs, {
      where: {
        type: 'terms_and_conditions',
        status: 'published',
        deletedAt: null,
      },
      orderBy: { updatedAt: 'desc' },
    });
  });

  it('throws NotFoundException when document does not exist', async () => {
    const service = createService();
    await assert.rejects(
      () => service.findOne('missing-id'),
      NotFoundException,
    );
  });

  it('updates document while allowing self when already published', async () => {
    let checkedNotId: unknown;
    const service = createService({
      prisma: {
        legalDocument: {
          findFirst: async (args: { where: Record<string, unknown> }) => {
            if (args.where.id === 'doc-1' && args.where.deletedAt === null) {
              return {
                id: 'doc-1',
                type: LegalDocumentType.TERMS_AND_CONDITIONS,
                title: 'Old Title',
                content: '<p>Old</p>',
                status: ContentStatus.PUBLISHED,
                deletedAt: null,
              };
            }
            checkedNotId = args.where.id;
            return null;
          },
          update: async (args: {
            where: { id: string };
            data: Record<string, unknown>;
          }) => ({
            id: args.where.id,
            ...args.data,
          }),
        },
      },
    });

    const updated = await service.update('doc-1', {
      title: '  Updated Title  ',
    });

    assert.deepEqual(checkedNotId, { not: 'doc-1' });
    assert.equal(updated.title, 'Updated Title');
  });

  it('throws ConflictException when update would create a duplicate published type', async () => {
    const service = createService({
      prisma: {
        legalDocument: {
          findFirst: async (args: { where: Record<string, unknown> }) => {
            if (args.where.id === 'doc-1' && args.where.deletedAt === null) {
              return {
                id: 'doc-1',
                type: LegalDocumentType.TERMS_AND_CONDITIONS,
                title: 'Draft Terms',
                content: '<p>Draft</p>',
                status: ContentStatus.DRAFT,
                deletedAt: null,
              };
            }
            return { id: 'doc-2' };
          },
        },
      },
    });

    await assert.rejects(
      () => service.update('doc-1', { status: ContentStatus.PUBLISHED }),
      ConflictException,
    );
  });

  it('soft-deletes on remove and validates conflicts and state on restore', async () => {
    let softDeleted = false;
    let restored = false;

    const service = createService({
      prisma: {
        legalDocument: {
          findFirst: async (args: { where: Record<string, unknown> }) => {
            if (args.where.id === 'doc-1') {
              return {
                id: 'doc-1',
                type: LegalDocumentType.PRIVACY_POLICY,
                title: 'Privacy Policy',
                content: '<p>Body</p>',
                status: ContentStatus.DRAFT,
                deletedAt: null,
              };
            }
            if (args.where.type === LegalDocumentType.TERMS_AND_CONDITIONS) {
              return { id: 'other-published' };
            }
            return null;
          },
          findUnique: async (args: { where: { id: string } }) => {
            if (args.where.id === 'active-doc') {
              return {
                id: 'active-doc',
                type: LegalDocumentType.PRIVACY_POLICY,
                status: ContentStatus.DRAFT,
                deletedAt: null,
              };
            }
            if (args.where.id === 'conflict-doc') {
              return {
                id: 'conflict-doc',
                type: LegalDocumentType.TERMS_AND_CONDITIONS,
                status: ContentStatus.PUBLISHED,
                deletedAt: new Date(),
              };
            }
            if (args.where.id === 'doc-1') {
              return {
                id: 'doc-1',
                type: LegalDocumentType.PRIVACY_POLICY,
                status: ContentStatus.PUBLISHED,
                deletedAt: new Date(),
              };
            }
            return null;
          },
          update: async (args: {
            where: { id: string };
            data: Record<string, unknown>;
          }) => {
            if (args.data.deletedAt instanceof Date) {
              softDeleted = true;
            }
            if (args.data.deletedAt === null) {
              restored = true;
            }
            return {
              id: args.where.id,
              ...args.data,
            };
          },
        },
      },
    });

    await service.remove('doc-1');
    assert.equal(softDeleted, true);

    await assert.rejects(
      () => service.restore('missing-id'),
      NotFoundException,
    );
    await assert.rejects(
      () => service.restore('active-doc'),
      BadRequestException,
    );
    await assert.rejects(
      () => service.restore('conflict-doc'),
      ConflictException,
    );

    const restoredDoc = await service.restore('doc-1');
    assert.equal(restored, true);
    assert.equal(restoredDoc.deletedAt, null);
  });
});
