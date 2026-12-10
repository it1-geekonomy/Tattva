import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';
import { LegalDocumentType } from '../../../common/enums/legal-document-type.enum';

export class CreateLegalDocumentDto {
  @ApiProperty({
    enum: LegalDocumentType,
    example: LegalDocumentType.TERMS_AND_CONDITIONS,
    description: 'Type of legal document',
  })
  @IsEnum(LegalDocumentType)
  type: LegalDocumentType;

  @ApiProperty({
    example: 'Terms and Conditions',
    maxLength: 255,
    description: 'Document title',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @ApiProperty({
    example: '<p>By accessing this website...</p>',
    description: 'Document body content (HTML or Markdown)',
  })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({
    enum: ContentStatus,
    default: ContentStatus.DRAFT,
    description: 'Publication status',
  })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
