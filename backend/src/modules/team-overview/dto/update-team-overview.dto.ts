import { PartialType } from '@nestjs/swagger';
import { CreateTeamOverviewDto } from './create-team-overview.dto';

export class UpdateTeamOverviewDto extends PartialType(CreateTeamOverviewDto) {}
