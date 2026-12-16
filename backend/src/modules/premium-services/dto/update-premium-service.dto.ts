import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreatePremiumServiceDto } from './create-premium-service.dto';

const toBool = ({ value }: { value: unknown }) =>
  value === true || value === 'true';

export class UpdatePremiumServiceDto extends PartialType(
  CreatePremiumServiceDto,
) {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toBool)
  @IsBoolean()
  removeIconImage?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toBool)
  @IsBoolean()
  removeGalleryImage1?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toBool)
  @IsBoolean()
  removeGalleryImage2?: boolean;
}
