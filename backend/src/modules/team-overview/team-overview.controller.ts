import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import { type CdnFile } from '../../common/storage/cdn.service';
import { CreateTeamOverviewDto } from './dto/create-team-overview.dto';
import { QueryTeamOverviewDto } from './dto/query-team-overview.dto';
import {
  CreateTeamOverviewMultipartDto,
  UpdateTeamOverviewMultipartDto,
} from './dto/team-overview-multipart.dto';
import { UpdateTeamOverviewDto } from './dto/update-team-overview.dto';
import { TeamOverviewService } from './team-overview.service';

const UNAUTHORIZED = {
  description: 'Missing, invalid, or expired bearer token',
};

@ApiTags(ApiTagsConst.TEAM_OVERVIEW)
@Controller('team-overview')
export class TeamOverviewController {
  constructor(private readonly teamOverviewService: TeamOverviewService) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'Get published team overview (public)' })
  @ApiOkResponse({ description: 'Published team overview or null' })
  async findPublic() {
    const data = await this.teamOverviewService.findPublic();
    return { statusCode: HttpStatus.OK, data };
  }

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Create team overview (admin)' })
  @ApiBody({ type: CreateTeamOverviewMultipartDto })
  @ApiCreatedResponse({ description: 'Team overview created successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async create(
    @Body() dto: CreateTeamOverviewDto,
    @UploadedFile() file?: CdnFile,
  ) {
    const data = await this.teamOverviewService.create(dto, file);
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'List team overview entries with pagination (admin)',
  })
  @ApiOkResponse({ description: 'Paginated list of team overview entries' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findAll(@Query() query: QueryTeamOverviewDto) {
    const result = await this.teamOverviewService.findAll(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List deleted team overview entries (trash)' })
  @ApiOkResponse({ description: 'Paginated trash list' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findDeleted(@Query() query: PaginationQueryDto) {
    const result = await this.teamOverviewService.findDeleted(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get team overview by id (admin)' })
  @ApiOkResponse({ description: 'Team overview details' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.teamOverviewService.findOne(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Update team overview (admin)' })
  @ApiBody({ type: UpdateTeamOverviewMultipartDto })
  @ApiOkResponse({ description: 'Team overview updated successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTeamOverviewDto,
    @UploadedFile() file?: CdnFile,
  ) {
    const data = await this.teamOverviewService.update(id, dto, file);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore soft-deleted team overview (admin)' })
  @ApiOkResponse({ description: 'Team overview restored successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.teamOverviewService.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft delete team overview (admin)' })
  @ApiOkResponse({ description: 'Team overview soft deleted successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.teamOverviewService.remove(id);
    return { statusCode: HttpStatus.OK };
  }
}
