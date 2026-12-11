import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';

export class CreateTeamOverviewDto {
  @ApiPropertyOptional({
    example: 'Meet the Team Behind Your Experience.',
    maxLength: 255,
    description: 'Team overview section heading',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(255)
  heading?: string;

  @ApiPropertyOptional({
    example:
      'Our experience centre team is here to guide you through designs, materials and finishes, helping you explore the possibilities for your home.',
    description: 'Team overview narrative description',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    enum: ContentStatus,
    default: ContentStatus.DRAFT,
    description: 'Publication status',
  })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
