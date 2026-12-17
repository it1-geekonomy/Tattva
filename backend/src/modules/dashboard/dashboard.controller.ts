import { Controller, Get, HttpStatus } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { DashboardService } from './dashboard.service';

@ApiTags(ApiTagsConst.DASHBOARD)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get CMS overview summary, counts, and recent leads' })
  @ApiOkResponse({ description: 'Dashboard overview data' })
  async getOverview() {
    const data = await this.dashboardService.getOverview();
    return { statusCode: HttpStatus.OK, data };
  }
}
