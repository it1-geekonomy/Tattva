import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateBlogBlockDto {
  @ApiProperty({
    example: 'Warmth Through Natural Timber',
    maxLength: 255,
    description: 'Section heading',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  heading: string;

  @ApiPropertyOptional({
    example: 'Key takeaways on selecting sustainable hardwoods.',
    description: 'Optional lead-in description',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  shortDescription?: string;

  @ApiPropertyOptional({
    example: 'Custom teak joinery in the living room',
    description: 'Optional caption (requires an uploaded image)',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  imageCaption?: string;

  @ApiProperty({
    example: '<p>Selecting sustainably sourced timber...</p>',
    description: 'Section body content',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({
    example: 1,
    default: 1,
    minimum: 1,
    description: 'Unique display order within the blog post',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  displayOrder?: number;
}
