import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateTeamOverviewDto } from './create-team-overview.dto';

export class CreateTeamOverviewMultipartDto extends CreateTeamOverviewDto {
  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Team group image file (WebP, AVIF, JPEG, or PNG, max 5MB)',
  })
  file?: unknown;
}

export class UpdateTeamOverviewMultipartDto extends PartialType(
  CreateTeamOverviewMultipartDto,
) {}
