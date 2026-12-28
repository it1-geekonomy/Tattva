import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateModularProjectDto } from './create-modular-project.dto';

export class CreateModularProjectMultipartDto extends CreateModularProjectDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Card image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  cardImage: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description:
      'Optional details image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  detailsImage?: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description:
      'Optional gallery main image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  galleryMainImage?: unknown;

  @ApiPropertyOptional({
    type: 'array',
    items: { type: 'string', format: 'binary' },
    description: 'Optional gallery image files',
  })
  galleryImages?: unknown[];
}

export class UpdateModularProjectMultipartDto extends PartialType(
  CreateModularProjectMultipartDto,
) {}
