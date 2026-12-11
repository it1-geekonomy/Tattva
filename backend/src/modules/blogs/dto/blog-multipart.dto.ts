import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateBlogDto } from './create-blog.dto';

export class CreateBlogMultipartDto extends CreateBlogDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Card image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  cardImage: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Optional hero image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  heroImage?: unknown;
}

export class UpdateBlogMultipartDto extends PartialType(
  CreateBlogMultipartDto,
) {}
