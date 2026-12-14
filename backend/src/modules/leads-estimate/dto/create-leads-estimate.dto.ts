import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsEnum,
  IsNumber,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { EstimateFormType } from '../../../common/enums/estimate-form-type.enum';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateLeadsEstimateDto {
  @ApiProperty({
    enum: EstimateFormType,
    example: EstimateFormType.NORMAL,
  })
  @IsEnum(EstimateFormType)
  formType!: EstimateFormType;

  @ApiProperty({
    example: 'John Doe',
    maxLength: 255,
  })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  fullName!: string;

  @ApiProperty({
    example: 'john.doe@example.com',
    maxLength: 255,
  })
  @Transform(trim)
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(255)
  email!: string;

  @ApiProperty({
    example: '+919876543210',
    maxLength: 20,
  })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  phone!: string;

  @ApiProperty({
    example: 'Modular Kitchen & Wardrobes',
    maxLength: 255,
  })
  @ValidateIf((dto) => dto.formType === EstimateFormType.NORMAL)
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  projectType?: string;

  @ApiProperty({
    example: 'Looking for a 3BHK modular interior estimate in Bengaluru.',
  })
  @ValidateIf((dto) => dto.formType === EstimateFormType.NORMAL)
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  message?: string;

  @ApiPropertyOptional({
    example: 'Bengaluru',
    maxLength: 255,
  })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255)
  projectLocation?: string;

  @ApiPropertyOptional({
    example: 'Apartment',
    maxLength: 100,
  })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(100)
  propertyType?: string;

  @ApiPropertyOptional({
    example: 2500000,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  approximateBudget?: number;

  @ApiPropertyOptional({
    example: ['Living room', 'Kitchen', 'Bedrooms'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  areasRequired?: string[];

  @ApiPropertyOptional({
    example: 'Within 3 months',
    maxLength: 100,
  })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(100)
  preferredTimeline?: string;

  @ApiPropertyOptional({
    example: 'Include modular storage and premium finishes.',
  })
  @IsOptional()
  @Transform(trim)
  @IsString()
  additionalRequirements?: string;
}
