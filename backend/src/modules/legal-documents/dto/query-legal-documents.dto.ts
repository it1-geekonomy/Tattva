import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { ContentStatus } from '../../../common/enums/content-status.enum';
import { LegalDocumentType } from '../../../common/enums/legal-document-type.enum';

export class QueryLegalDocumentsDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: LegalDocumentType,
    description: 'Filter legal documents by type',
  })
  @IsOptional()
  @IsEnum(LegalDocumentType)
  type?: LegalDocumentType;

  @ApiPropertyOptional({
    enum: ContentStatus,
    description: 'Filter legal documents by publication status',
  })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
