import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { ContentStatus } from '../../../common/enums/content-status.enum';
import { SiteType } from '../../../common/enums/site-type.enum';

export class QueryLeadsContactDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: SiteType,
    description: 'Filter leads by site type (premium or modular)',
  })
  @IsOptional()
  @IsEnum(SiteType)
  siteType?: SiteType;

  @ApiPropertyOptional({
    enum: ContentStatus,
    description: 'Filter leads by status',
  })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
