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
import {
  ApiBearerAuth,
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
import { CreateFaqDto } from './dto/create-faq.dto';
import { PublicFaqQueryDto } from './dto/public-faq-query.dto';
import { QueryFaqDto } from './dto/query-faq.dto';
import { UpdateFaqDto } from './dto/update-faq.dto';
import { FaqsService } from './faqs.service';

const UNAUTHORIZED = {
  description: 'Missing, invalid, or expired bearer token',
};

@ApiTags(ApiTagsConst.FAQS)
@Controller('faqs')
export class FaqsController {
  constructor(private readonly faqsService: FaqsService) {}

  @Public()
  @Get('public')
  @ApiOperation({
    summary: 'List published FAQs for storefront (public)',
  })
  @ApiOkResponse({
    description: 'Published FAQs ordered by displayOrder',
  })
  async findAllPublic(@Query() query: PublicFaqQueryDto) {
    const data = await this.faqsService.findAllPublic(query.siteType);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create one or more FAQs (admin)' })
  @ApiCreatedResponse({
    description: 'FAQs created successfully',
  })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async create(@Body() dto: CreateFaqDto) {
    const data = await this.faqsService.create(dto);
    return {
      statusCode: HttpStatus.CREATED,
      data,
    };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List all FAQs with pagination & search (admin)' })
  @ApiOkResponse({ description: 'Paginated list of FAQs' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findAll(@Query() query: QueryFaqDto) {
    const result = await this.faqsService.findAll(query);
    return {
      statusCode: HttpStatus.OK,
      ...result,
    };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'List recently deleted FAQs (CMS trash)',
  })
  @ApiOkResponse({ description: 'Paginated trash list' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findDeleted(@Query() query: PaginationQueryDto) {
    const result = await this.faqsService.findDeleted(query);
    return {
      statusCode: HttpStatus.OK,
      ...result,
    };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get FAQ by id (admin)' })
  @ApiOkResponse({
    description: 'FAQ details',
  })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.faqsService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update FAQ (admin)' })
  @ApiOkResponse({
    description: 'FAQ updated successfully',
  })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateFaqDto,
  ) {
    const data = await this.faqsService.update(id, dto);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore soft-deleted FAQ (admin)' })
  @ApiOkResponse({
    description: 'FAQ restored successfully',
  })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.faqsService.restore(id);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft delete FAQ (admin)' })
  @ApiOkResponse({ description: 'FAQ soft deleted successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.faqsService.remove(id);
    return {
      statusCode: HttpStatus.OK,
    };
  }
}
