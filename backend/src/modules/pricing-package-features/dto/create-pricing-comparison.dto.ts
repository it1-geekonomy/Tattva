import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class PricingPackageValueDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  packageId!: string;

  @ApiProperty({ example: 'Included' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  featureValue!: string;
}

export class PricingFeatureItemDto {
  @ApiProperty({ example: 'Modular Kitchen' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  featureName!: string;

  @ApiPropertyOptional({ type: [PricingPackageValueDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PricingPackageValueDto)
  packageValues!: PricingPackageValueDto[];
}

export class PricingCategoryDto {
  @ApiProperty({ example: 'Kitchen' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  categoryName!: string;

  @ApiProperty({ type: [PricingFeatureItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PricingFeatureItemDto)
  features!: PricingFeatureItemDto[];
}

export class CreatePricingComparisonDto {
  @ApiProperty({ type: [PricingCategoryDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PricingCategoryDto)
  categories!: PricingCategoryDto[];
}
