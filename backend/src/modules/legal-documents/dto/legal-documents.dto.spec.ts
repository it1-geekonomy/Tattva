import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { ContentStatus } from '../../../common/enums/content-status.enum';
import { LegalDocumentType } from '../../../common/enums/legal-document-type.enum';
import { CreateLegalDocumentDto } from './create-legal-document.dto';
import { QueryLegalDocumentsDto } from './query-legal-documents.dto';
import { UpdateLegalDocumentDto } from './update-legal-document.dto';

const pipe = new ValidationPipe({
  whitelist: true,
  transform: true,
  forbidNonWhitelisted: true,
});

describe('LegalDocuments DTOs', () => {
  it('validates and trims CreateLegalDocumentDto', async () => {
    const dto = await pipe.transform(
      {
        type: LegalDocumentType.TERMS_AND_CONDITIONS,
        title: '  Terms and Conditions  ',
        content: '<p>Terms</p>',
        status: ContentStatus.PUBLISHED,
      },
      { type: 'body', metatype: CreateLegalDocumentDto },
    );

    assert.equal(dto.type, LegalDocumentType.TERMS_AND_CONDITIONS);
    assert.equal(dto.title, 'Terms and Conditions');
    assert.equal(dto.content, '<p>Terms</p>');
    assert.equal(dto.status, ContentStatus.PUBLISHED);
  });

  it('rejects whitespace-only title, invalid type, and extra properties', async () => {
    await assert.rejects(
      () =>
        pipe.transform(
          {
            type: LegalDocumentType.PRIVACY_POLICY,
            title: '   ',
            content: '<p>Body</p>',
          },
          { type: 'body', metatype: CreateLegalDocumentDto },
        ),
      BadRequestException,
    );

    await assert.rejects(
      () =>
        pipe.transform(
          {
            type: 'cookie_policy',
            title: 'Cookies',
            content: '<p>Body</p>',
          },
          { type: 'body', metatype: CreateLegalDocumentDto },
        ),
      BadRequestException,
    );

    await assert.rejects(
      () =>
        pipe.transform(
          {
            type: LegalDocumentType.PRIVACY_POLICY,
            title: 'Privacy Policy',
            content: '<p>Body</p>',
            unexpected: true,
          },
          { type: 'body', metatype: CreateLegalDocumentDto },
        ),
      BadRequestException,
    );
  });

  it('validates partial updates and query DTOs', async () => {
    const updateDto = await pipe.transform(
      { title: '  Updated Privacy Policy  ' },
      { type: 'body', metatype: UpdateLegalDocumentDto },
    );
    assert.equal(updateDto.title, 'Updated Privacy Policy');

    const queryDto = await pipe.transform(
      {
        page: '2',
        limit: '15',
        type: LegalDocumentType.PRIVACY_POLICY,
        status: ContentStatus.DRAFT,
        includeDeleted: 'true',
      },
      { type: 'query', metatype: QueryLegalDocumentsDto },
    );
    assert.equal(queryDto.page, 2);
    assert.equal(queryDto.limit, 15);
    assert.equal(queryDto.type, LegalDocumentType.PRIVACY_POLICY);
    assert.equal(queryDto.status, ContentStatus.DRAFT);
    assert.equal(queryDto.includeDeleted, true);
  });
});
