import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { plainToInstance, Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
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

function parseJsonArray<T>(value: unknown, cls?: new () => T): unknown {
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

export class ModularProjectSpaceInputDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  id?: string;

  @ApiProperty({ example: 'Living & Dining', maxLength: 255 })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @ApiProperty({ example: 'Warm oak cabinetry and clean media wall...' })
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

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  existingImageUrl?: string | null;
}

export class ModularOverviewFactDto {
  @ApiProperty({ example: 'Configuration' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  label!: string;

  @ApiProperty({ example: '3 BHK' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  value!: string;
}

export class ModularDetailSplitItemDto {
  @ApiProperty({ example: 'Materials & Finishes' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ example: 'Matte laminate with fluted oak accents.' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  description!: string;
}

export class CreateModularProjectDto {
  @ApiProperty({ example: 'Urban 3 BHK Home', maxLength: 255 })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @ApiPropertyOptional({ example: 'urban-3-bhk-home', maxLength: 255 })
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

  @ApiProperty({ example: 'Entire Home', maxLength: 100 })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  category!: string;

  @ApiProperty({ example: 'A calm, functional 3 BHK residence...' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(100)
  overviewEyebrow?: string;

  @ApiPropertyOptional({ maxLength: 255 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255)
  overviewHeading?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @Transform(({ value }) => parseJsonArray(value))
  @IsArray()
  @IsString({ each: true })
  overviewParagraphs?: string[];

  @ApiPropertyOptional({ type: [ModularOverviewFactDto] })
  @IsOptional()
  @Transform(({ value }) => parseJsonArray(value, ModularOverviewFactDto))
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ModularOverviewFactDto)
  overviewFacts?: ModularOverviewFactDto[];

  @ApiPropertyOptional({ example: 'THE GALLERY', maxLength: 100 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(100)
  galleryEyebrow?: string;

  @ApiPropertyOptional({ example: 'A closer look', maxLength: 255 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255)
  galleryHeading?: string;

  @ApiPropertyOptional({ maxLength: 255 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255)
  galleryCaption?: string;

  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(100)
  narrativeEyebrow?: string;

  @ApiPropertyOptional({ maxLength: 255 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255)
  narrativeHeading?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @Transform(({ value }) => parseJsonArray(value))
  @IsArray()
  @IsString({ each: true })
  narrativeParagraphs?: string[];

  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(100)
  detailsEyebrow?: string;

  @ApiPropertyOptional({ maxLength: 255 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255)
  detailsHeading?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @Transform(({ value }) => parseJsonArray(value))
  @IsArray()
  @IsString({ each: true })
  detailsParagraphs?: string[];

  @ApiPropertyOptional({ example: 'ROOM BY ROOM', maxLength: 100 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(100)
  spacesEyebrow?: string;

  @ApiPropertyOptional({ example: 'Spaces in this home', maxLength: 255 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255)
  spacesHeading?: string;

  @ApiPropertyOptional({ maxLength: 255 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255)
  spacesFootnote?: string;

  @ApiPropertyOptional({ type: [ModularProjectSpaceInputDto] })
  @IsOptional()
  @Transform(({ value }) =>
    parseJsonArray(value, ModularProjectSpaceInputDto),
  )
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ModularProjectSpaceInputDto)
  spaces?: ModularProjectSpaceInputDto[];

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  showOnHome?: boolean;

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
