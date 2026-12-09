import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';
import { SiteType } from '../../../common/enums/site-type.enum';

export class CreateHomeBannerDto {
  @ApiProperty({
    enum: SiteType,
    example: SiteType.PREMIUM,
    description: 'Target storefront site type (premium or modular)',
  })
  @IsEnum(SiteType)
  siteType: SiteType;

  @ApiPropertyOptional({
    description: 'Display order in the hero slider (1-based)',
    default: 1,
    minimum: 1,
    example: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  displayOrder?: number;

  @ApiPropertyOptional({
    enum: ContentStatus,
    default: ContentStatus.DRAFT,
    description: 'Publication status',
  })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
