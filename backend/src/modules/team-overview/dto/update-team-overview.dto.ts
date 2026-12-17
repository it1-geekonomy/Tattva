import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateTeamOverviewDto } from './create-team-overview.dto';

export class UpdateTeamOverviewDto extends PartialType(CreateTeamOverviewDto) {
  @ApiPropertyOptional({
    description: 'Set to true to remove the existing team group image',
  })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  removeImage?: boolean;
}
