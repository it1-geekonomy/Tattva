import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsNumber,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class PricingPackageItemDto {
  @ApiProperty({ example: 'Essential', maxLength: 100 })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @ApiProperty({ example: '2 BHK', maxLength: 50 })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  bhkType!: string;

  @ApiPropertyOptional({ example: 'Ideal for 2 BHK Homes', maxLength: 255 })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255)
  description?: string;

  @ApiProperty({ example: 385000, maximum: 9999999999.99 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0, { message: 'Starting price must be at least 0' })
  @Max(9999999999.99, {
    message: 'Starting price must not exceed 9,999,999,999.99',
  })
  startingPrice!: number;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isPopular?: boolean;

  @ApiProperty({
    type: [String],
    example: ['Modular Kitchen', 'Bedroom Wardrobes'],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'add at least one package highlight' })
  @IsString({ each: true, message: 'Each package highlight must be text' })
  packageHighlights!: string[];

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  status?: boolean;
}

export class CreatePricingPackagesDto {
  @ApiProperty({ type: [PricingPackageItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PricingPackageItemDto)
  packages!: PricingPackageItemDto[];
}
