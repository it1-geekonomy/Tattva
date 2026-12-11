import { ApiPropertyOptional, PickType } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class PublicBlogQueryDto extends PickType(PaginationQueryDto, [
  'page',
  'limit',
  'search',
] as const) {
  @ApiPropertyOptional({
    description: 'Filter published blogs by category UUID',
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string;
}
