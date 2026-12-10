import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';
import { CreateLeadsEstimateDto } from './create-leads-estimate.dto';

export class UpdateLeadsEstimateDto extends PartialType(
  CreateLeadsEstimateDto,
) {
  @ApiPropertyOptional({
    enum: ContentStatus,
    description: 'Estimate lead status (draft, published, or archived)',
  })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
