import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { plainToInstance, Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

function parseJsonArray<T>(
  value: unknown,
  cls?: new () => T,
): unknown {
  let parsed = value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return value;
    }
  }
  if (Array.isArray(parsed) && cls) {
    return plainToInstance(cls, parsed);
  }
  return parsed;
}

export class ModularServiceLayoutInputDto {
  @ApiPropertyOptional({ description: 'Existing layout ID when updating' })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiProperty({ example: '01', maxLength: 20 })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  number!: string;

  @ApiProperty({ example: 'L-shaped kitchen', maxLength: 255 })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @ApiProperty({ example: 'Two adjoining runs keep the centre open.' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  displayOrder?: number;

  @ApiPropertyOptional({ description: 'Existing image URL to retain on update' })
  @IsOptional()
  @IsString()
  existingImageUrl?: string | null;
}

export class ModularDesignDetailItemDto {
  @ApiProperty({ example: 'Cabinetry & storage' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ example: 'Plan deep drawers for cookware...' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  description!: string;
}

export class CreateModularServiceDto {
  @ApiProperty({ example: 'Modular Kitchens', maxLength: 255 })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @ApiPropertyOptional({ example: 'modular-kitchen', maxLength: 255 })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message:
      'slug must contain lowercase alphanumeric words separated by hyphens',
  })
  @MaxLength(255)
  slug?: string;

  @ApiProperty({ example: 'Designed around the way you cook, gather and live.' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiPropertyOptional({ maxLength: 255 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255)
  bannerTitle?: string;

  @ApiPropertyOptional({ example: 'THE KITCHEN, RECONSIDERED', maxLength: 100 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(100)
  introEyebrow?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @Transform(({ value }) => parseJsonArray(value))
  @IsArray()
  @IsString({ each: true })
  introHeadingLines?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @Transform(({ value }) => parseJsonArray(value))
  @IsArray()
  @IsString({ each: true })
  introParagraphs?: string[];

  @ApiPropertyOptional({ example: 'KITCHEN LAYOUTS', maxLength: 100 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(100)
  layoutsEyebrow?: string;

  @ApiPropertyOptional({ example: 'Find the right layout', maxLength: 255 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255)
  layoutsHeading?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(trim)
  @IsString()
  layoutsDescription?: string;

  @ApiPropertyOptional({ type: [ModularServiceLayoutInputDto] })
  @IsOptional()
  @Transform(({ value }) =>
    parseJsonArray(value, ModularServiceLayoutInputDto),
  )
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ModularServiceLayoutInputDto)
  layouts?: ModularServiceLayoutInputDto[];

  @ApiPropertyOptional({ example: 'DESIGN DETAILS', maxLength: 100 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(100)
  designDetailsEyebrow?: string;

  @ApiPropertyOptional({
    example: 'Considered at every touchpoint',
    maxLength: 255,
  })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255)
  designDetailsHeading?: string;

  @ApiPropertyOptional({ type: [ModularDesignDetailItemDto] })
  @IsOptional()
  @Transform(({ value }) =>
    parseJsonArray(value, ModularDesignDetailItemDto),
  )
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ModularDesignDetailItemDto)
  designDetails?: ModularDesignDetailItemDto[];

  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  displayOrder?: number;

  @ApiPropertyOptional({ enum: ContentStatus, default: ContentStatus.DRAFT })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
