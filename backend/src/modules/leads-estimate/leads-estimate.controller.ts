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
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import { CreateLeadsEstimateDto } from './dto/create-leads-estimate.dto';
import { QueryLeadsEstimateDto } from './dto/query-leads-estimate.dto';
import { UpdateLeadsEstimateDto } from './dto/update-leads-estimate.dto';
import { LeadsEstimateService } from './leads-estimate.service';

@ApiTags(ApiTagsConst.LEADS_ESTIMATE)
@Controller('leads-estimate')
export class LeadsEstimateController {
  constructor(private readonly leadsEstimateService: LeadsEstimateService) {}

  @Public()
  @Post()
  @ApiOperation({ summary: 'Create a new estimate lead (public)' })
  async create(@Body() dto: CreateLeadsEstimateDto) {
    const data = await this.leadsEstimateService.create(dto);
    return { statusCode: HttpStatus.CREATED, data };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'List all estimate leads with pagination & search (admin)',
  })
  async findAll(@Query() query: QueryLeadsEstimateDto) {
    const result = await this.leadsEstimateService.findAll(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'List recently deleted estimate leads (CMS trash)',
  })
  async findDeleted(@Query() query: PaginationQueryDto) {
    const result = await this.leadsEstimateService.findDeleted(query);
    return { statusCode: HttpStatus.OK, ...result };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get estimate lead by id (admin)' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.leadsEstimateService.findOne(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update estimate lead (admin)' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateLeadsEstimateDto,
  ) {
    const data = await this.leadsEstimateService.update(id, dto);
    return { statusCode: HttpStatus.OK, data };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore soft-deleted estimate lead (admin)' })
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.leadsEstimateService.restore(id);
    return { statusCode: HttpStatus.OK, data };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft-delete estimate lead (admin)' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.leadsEstimateService.remove(id);
    return { statusCode: HttpStatus.OK };
  }
}
