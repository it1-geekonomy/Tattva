import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateTestimonialDto } from './create-testimonial.dto';

export class CreateTestimonialMultipartDto extends CreateTestimonialDto {
  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Client portrait image (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  clientImage?: unknown;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description:
      'Testimonial showcase image (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  testimonialImage?: unknown;
}

export class UpdateTestimonialMultipartDto extends PartialType(
  CreateTestimonialMultipartDto,
) {}
