import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HttpStatus } from '@nestjs/common';
import { ContentStatus } from '../../common/enums/content-status.enum';
import { LegalDocumentType } from '../../common/enums/legal-document-type.enum';
import { LegalDocumentsController } from './legal-documents.controller';
import { LegalDocumentsService } from './legal-documents.service';

describe('LegalDocumentsController', () => {
  it('delegates public, CRUD, trash, and restore endpoints to LegalDocumentsService', async () => {
    const sampleDoc = {
      id: '11111111-1111-4111-8111-111111111111',
      type: LegalDocumentType.PRIVACY_POLICY,
      title: 'Privacy Policy',
      content: '<p>Policy</p>',
      status: ContentStatus.PUBLISHED,
      deletedAt: null,
    };
    const paginated = {
      data: [sampleDoc],
      meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
    };

    const calls: string[] = [];
    const mockService = {
      findPublished: async (type: LegalDocumentType) => {
        calls.push(`findPublished:${type}`);
        return sampleDoc;
      },
      create: async () => {
        calls.push('create');
        return sampleDoc;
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
        return sampleDoc;
      },
      update: async (id: string) => {
        calls.push(`update:${id}`);
        return sampleDoc;
      },
      restore: async (id: string) => {
        calls.push(`restore:${id}`);
        return sampleDoc;
      },
      remove: async (id: string) => {
        calls.push(`remove:${id}`);
      },
    } as unknown as LegalDocumentsService;

    const controller = new LegalDocumentsController(mockService);

    assert.deepEqual(
      await controller.findPublished(LegalDocumentType.TERMS_AND_CONDITIONS),
      { statusCode: HttpStatus.OK, data: sampleDoc },
    );

    assert.deepEqual(
      await controller.create({
        type: LegalDocumentType.PRIVACY_POLICY,
        title: 'Privacy Policy',
        content: '<p>Policy</p>',
      }),
      { statusCode: HttpStatus.CREATED, data: sampleDoc },
    );

    assert.deepEqual(await controller.findAll({}), {
      statusCode: HttpStatus.OK,
      ...paginated,
    });

    assert.deepEqual(await controller.findDeleted({}), {
      statusCode: HttpStatus.OK,
      ...paginated,
    });

    assert.deepEqual(await controller.findOne(sampleDoc.id), {
      statusCode: HttpStatus.OK,
      data: sampleDoc,
    });

    assert.deepEqual(
      await controller.update(sampleDoc.id, { title: 'Updated' }),
      { statusCode: HttpStatus.OK, data: sampleDoc },
    );

    assert.deepEqual(await controller.restore(sampleDoc.id), {
      statusCode: HttpStatus.OK,
      data: sampleDoc,
    });

    assert.deepEqual(await controller.remove(sampleDoc.id), {
      statusCode: HttpStatus.OK,
    });

    assert.deepEqual(calls, [
      'findPublished:terms_and_conditions',
      'create',
      'findAll',
      'findDeleted',
      `findOne:${sampleDoc.id}`,
      `update:${sampleDoc.id}`,
      `restore:${sampleDoc.id}`,
      `remove:${sampleDoc.id}`,
    ]);
  });
});
