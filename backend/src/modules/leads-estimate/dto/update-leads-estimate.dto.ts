import { PartialType } from '@nestjs/swagger';
import { CreateLeadsEstimateDto } from './create-leads-estimate.dto';

export class UpdateLeadsEstimateDto extends PartialType(
  CreateLeadsEstimateDto,
) {}
