import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreatePremiumProjectDto } from './create-premium-project.dto';

export class CreatePremiumProjectMultipartDto extends CreatePremiumProjectDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Card image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  cardImage: unknown;

  @ApiPropertyOptional({
    type: 'array',
    items: { type: 'string', format: 'binary' },
    description: 'Optional hero image files (max 4)',
  })
  heroImages?: unknown[];

  @ApiPropertyOptional({
    type: 'array',
    items: { type: 'string', format: 'binary' },
    description: 'Optional gallery image files (max 12)',
  })
  galleryImages?: unknown[];
}

export class UpdatePremiumProjectMultipartDto extends PartialType(
  CreatePremiumProjectMultipartDto,
) {}
