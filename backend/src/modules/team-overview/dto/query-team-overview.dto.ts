import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { ContentStatus } from '../../../common/enums/content-status.enum';

export class QueryTeamOverviewDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: ContentStatus,
    description: 'Filter team overview entries by publication status',
  })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
