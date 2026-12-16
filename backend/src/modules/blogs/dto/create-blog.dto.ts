import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { plainToInstance, Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';
import { CreateBlogBlockDto } from './create-blog-block.dto';

export class CreateBlogDto {
  @ApiProperty({
    example: 'Designing Calm Spaces with Natural Materials',
    maxLength: 255,
    description: 'Blog post title',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @ApiPropertyOptional({
    example: 'designing-calm-spaces-with-natural-materials',
    maxLength: 255,
    description: 'Unique URL slug (auto-generated from title if omitted)',
  })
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

  @ApiProperty({
    example: '11111111-1111-4111-8111-111111111111',
    description: 'Blog category UUID',
  })
  @IsUUID()
  categoryId: string;

  @ApiProperty({
    example: '2026-12-10',
    description: 'Publication date (YYYY-MM-DD)',
  })
  @IsDateString()
  blogDate: string;

  @ApiPropertyOptional({
    example: 5,
    minimum: 1,
    maximum: 32767,
    description: 'Estimated reading time in minutes',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(32767)
  readTimeMinutes?: number;

  @ApiPropertyOptional({
    example: 'How tactile wood, stone, and daylight shape tranquil interiors.',
    description: 'Short summary for blog cards and metadata',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  shortDescription?: string;

  @ApiProperty({
    example:
      'Every durable interior begins with an honest look at how you live each day.',
    description: 'Introductory body content displayed before content blocks',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  introContent: string;

  @ApiPropertyOptional({
    enum: ContentStatus,
    default: ContentStatus.DRAFT,
    description: 'Publication status',
  })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;

  @ApiPropertyOptional({
    type: [CreateBlogBlockDto],
    description:
      'Optional initial content blocks (array or JSON string in multipart/form-data)',
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) return undefined;
      try {
        const parsed: unknown = JSON.parse(trimmed);
        return Array.isArray(parsed)
          ? plainToInstance(CreateBlogBlockDto, parsed)
          : parsed;
      } catch {
        return value;
      }
    }
    return Array.isArray(value)
      ? plainToInstance(CreateBlogBlockDto, value)
      : value;
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateBlogBlockDto)
  blocks?: CreateBlogBlockDto[];
}
