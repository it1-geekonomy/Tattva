import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateModularServiceDto } from './create-modular-service.dto';

export class CreateModularServiceMultipartDto extends CreateModularServiceDto {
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
      'Optional banner image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  bannerImage?: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description:
      'Optional design details image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  designDetailsImage?: unknown;
}

export class UpdateModularServiceMultipartDto extends PartialType(
  CreateModularServiceMultipartDto,
) {}
