import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';
import { SiteType } from '../../../common/enums/site-type.enum';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateFaqDto {
  @ApiProperty({
    enum: SiteType,
    example: SiteType.PREMIUM,
    description: 'Target storefront site type (premium or modular)',
  })
  @IsEnum(SiteType)
  siteType!: SiteType;

  @ApiProperty({
    example: 'How long does a full interior project take?',
  })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  question!: string;

  @ApiProperty({
    example:
      'Timelines typically range from 8 to 16 weeks depending on project scope.',
  })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  answer!: string;

  @ApiPropertyOptional({
    description: 'Display order in the FAQ list (1-based)',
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
