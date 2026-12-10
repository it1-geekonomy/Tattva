import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';

export class CreateTestimonialDto {
  @ApiProperty({
    example: 'Aarav Mehta',
    maxLength: 255,
    description: 'Client full name',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  clientName: string;

  @ApiPropertyOptional({
    example: 'Serene Villa Interiors',
    maxLength: 255,
    description: 'Associated project name',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(255)
  projectName?: string;

  @ApiProperty({
    example: 'Tattva transformed our home with extraordinary craftsmanship.',
    description: 'Testimonial quote or message',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiPropertyOptional({
    enum: ContentStatus,
    default: ContentStatus.DRAFT,
    description: 'Publication status',
  })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
