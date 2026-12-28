import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreatePremiumServiceDto } from './create-premium-service.dto';

export class CreatePremiumServiceMultipartDto extends CreatePremiumServiceDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Card image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  cardImage: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Optional icon image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  iconImage?: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description:
      'Optional gallery image 1 file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  galleryImage1?: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description:
      'Optional gallery image 2 file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  galleryImage2?: unknown;
}

export class UpdatePremiumServiceMultipartDto extends PartialType(
  CreatePremiumServiceMultipartDto,
) {}
