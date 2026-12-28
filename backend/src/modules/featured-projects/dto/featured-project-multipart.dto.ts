import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateFeaturedProjectDto } from './create-featured-project.dto';

export class CreateFeaturedProjectMultipartDto extends CreateFeaturedProjectDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Card image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  cardImage: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Optional main image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  mainImage?: unknown;

  @ApiPropertyOptional({
    type: 'array',
    items: { type: 'string', format: 'binary' },
    description: 'Optional gallery image files (max 8)',
  })
  galleryImages?: unknown[];
}

export class UpdateFeaturedProjectMultipartDto extends PartialType(
  CreateFeaturedProjectMultipartDto,
) {}
