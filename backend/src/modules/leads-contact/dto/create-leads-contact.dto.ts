import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { SiteType } from '../../../common/enums/site-type.enum';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateLeadsContactDto {
  @ApiProperty({
    enum: SiteType,
    example: SiteType.PREMIUM,
    description: 'Target storefront site type (premium or modular)',
  })
  @IsEnum(SiteType)
  siteType!: SiteType;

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

  @ApiPropertyOptional({
    example: '+919876543210',
    maxLength: 20,
  })
  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({
    example: 'Interior design consultation',
    maxLength: 255,
  })
  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(255)
  subject?: string;

  @ApiPropertyOptional({
    example: 'Residential',
    maxLength: 100,
  })
  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  projectType?: string;

  @ApiProperty({
    example: 'I am interested in your interior services. Please contact me.',
  })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  message!: string;
}
