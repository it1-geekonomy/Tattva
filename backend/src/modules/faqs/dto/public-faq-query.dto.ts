import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { SiteType } from '../../../common/enums/site-type.enum';

export class PublicFaqQueryDto {
  @ApiPropertyOptional({
    enum: SiteType,
    description: 'Filter published FAQs by site type (premium or modular)',
  })
  @IsOptional()
  @IsEnum(SiteType)
  siteType?: SiteType;
}
