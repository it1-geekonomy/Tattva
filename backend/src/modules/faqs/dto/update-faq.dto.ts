import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';
import { SiteType } from '../../../common/enums/site-type.enum';
import { CreateFaqItemDto } from './create-faq.dto';

export class UpdateFaqDto extends PartialType(CreateFaqItemDto) {
  @ApiPropertyOptional({
    enum: SiteType,
    description: 'Target storefront site type (premium or modular)',
  })
  @IsOptional()
  @IsEnum(SiteType)
  siteType?: SiteType;

  @ApiPropertyOptional({
    enum: ContentStatus,
    description: 'Publication status',
  })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
