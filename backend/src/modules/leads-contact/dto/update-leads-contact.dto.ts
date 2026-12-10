import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { ContentStatus } from '../../../common/enums/content-status.enum';
import { CreateLeadsContactDto } from './create-leads-contact.dto';

export class UpdateLeadsContactDto extends PartialType(CreateLeadsContactDto) {
  @ApiPropertyOptional({
    enum: ContentStatus,
    description: 'Lead status (draft, published, or archived)',
  })
  @IsOptional()
  @IsEnum(ContentStatus)
  status?: ContentStatus;
}
