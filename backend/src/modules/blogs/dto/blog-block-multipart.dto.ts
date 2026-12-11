import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateBlogBlockDto } from './create-blog-block.dto';

export class CreateBlogBlockMultipartDto extends CreateBlogBlockDto {
  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description:
      'Optional block image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  image?: unknown;
}

export class UpdateBlogBlockMultipartDto extends PartialType(
  CreateBlogBlockMultipartDto,
) {}
