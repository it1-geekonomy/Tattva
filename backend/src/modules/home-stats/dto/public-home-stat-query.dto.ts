import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { HomeStatType } from '../../../common/enums/home-stat-type.enum';

export class PublicHomeStatQueryDto {
  @ApiPropertyOptional({
    enum: HomeStatType,
    description: 'Filter published stats by section type (home or about)',
  })
  @IsOptional()
  @IsEnum(HomeStatType)
  type?: HomeStatType;
}
