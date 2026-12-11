import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';
import { HomeStatType } from '../../../common/enums/home-stat-type.enum';

export class CreateHomeStatDto {
  @ApiPropertyOptional({
    enum: HomeStatType,
    default: HomeStatType.HOME,
    example: HomeStatType.HOME,
    description: 'Target section type (home or about)',
  })
  @IsOptional()
  @IsEnum(HomeStatType)
  type?: HomeStatType;
  @ApiProperty({
    example: '250+',
    maxLength: 20,
    description: 'Formatted stat counter value',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  statValue: string;

  @ApiProperty({
    example: 'Projects Delivered',
    maxLength: 150,
    description: 'Short label describing the stat',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  label: string;

  @ApiPropertyOptional({
    example: 'Bespoke luxury and modular interiors delivered on schedule.',
    description: 'Optional supporting description',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Display order in the stats strip (1-based)',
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
