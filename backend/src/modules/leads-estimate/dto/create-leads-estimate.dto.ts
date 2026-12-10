import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateLeadsEstimateDto {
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
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  projectType!: string;

  @ApiProperty({
    example: 'Looking for a 3BHK modular interior estimate in Bengaluru.',
  })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  message!: string;
}
