import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateModularServiceDto } from './create-modular-service.dto';

const toBool = ({ value }: { value: unknown }) =>
  value === true || value === 'true';

export class UpdateModularServiceDto extends PartialType(
  CreateModularServiceDto,
) {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toBool)
  @IsBoolean()
  removeBannerImage?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toBool)
  @IsBoolean()
  removeDesignDetailsImage?: boolean;
}
