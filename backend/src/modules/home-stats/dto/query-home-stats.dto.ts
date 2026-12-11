import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { ContentStatus } from '../../../common/enums/content-status.enum';
import { HomeStatType } from '../../../common/enums/home-stat-type.enum';

export class QueryHomeStatsDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: HomeStatType,
    description: 'Filter home stats by section type (home or about)',
  })
  @IsOptional()
  @IsEnum(HomeStatType)
  type?: HomeStatType;

  @ApiPropertyOptional({
    enum: ContentStatus,
    description: 'Filter home stats by publication status',
  })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
