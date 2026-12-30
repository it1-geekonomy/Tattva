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
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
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
import { CreateTestimonialDto } from './dto/create-testimonial.dto';
import { QueryTestimonialsDto } from './dto/query-testimonials.dto';
import {
  CreateTestimonialMultipartDto,
  UpdateTestimonialMultipartDto,
} from './dto/testimonial-multipart.dto';
import { UpdateTestimonialDto } from './dto/update-testimonial.dto';
import {
  TestimonialsService,
  type TestimonialUploadFiles,
} from './testimonials.service';

const UNAUTHORIZED = {
  description: 'Missing, invalid, or expired bearer token',
};

const IMAGE_UPLOAD_FIELDS = [
  { name: 'clientImage', maxCount: 1 },
  { name: 'testimonialImage', maxCount: 1 },
];

@ApiTags(ApiTagsConst.TESTIMONIALS)
@Controller('testimonials')
export class TestimonialsController {
  constructor(private readonly testimonialsService: TestimonialsService) {}

  @Public()
  @Get('public')
  @ApiOperation({
    summary: 'List published testimonials for storefront (public)',
  })
  @ApiOkResponse({ description: 'List of published testimonials' })
  async findAllPublic() {
    const data = await this.testimonialsService.findAllPublic();
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileFieldsInterceptor(IMAGE_UPLOAD_FIELDS))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Create testimonial (admin)' })
  @ApiBody({ type: CreateTestimonialMultipartDto })
  @ApiCreatedResponse({ description: 'Testimonial created successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async create(
    @Body() dto: CreateTestimonialDto,
    @UploadedFiles() files?: TestimonialUploadFiles,
  ) {
    const data = await this.testimonialsService.create(dto, files);
    return {
      statusCode: HttpStatus.CREATED,
      data,
    };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'List all testimonials with pagination & search (admin)',
  })
  @ApiOkResponse({ description: 'Paginated list of testimonials' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findAll(@Query() query: QueryTestimonialsDto) {
    const result = await this.testimonialsService.findAll(query);
    return {
      statusCode: HttpStatus.OK,
      ...result,
    };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'List recently deleted testimonials (CMS trash)',
  })
  @ApiOkResponse({ description: 'Paginated trash list' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findDeleted(@Query() query: PaginationQueryDto) {
    const result = await this.testimonialsService.findDeleted(query);
    return {
      statusCode: HttpStatus.OK,
      ...result,
    };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get testimonial by id (admin)' })
  @ApiOkResponse({ description: 'Testimonial details' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.testimonialsService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @UseInterceptors(FileFieldsInterceptor(IMAGE_UPLOAD_FIELDS))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Update testimonial (admin)' })
  @ApiBody({ type: UpdateTestimonialMultipartDto })
  @ApiOkResponse({ description: 'Testimonial updated successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTestimonialDto,
    @UploadedFiles() files?: TestimonialUploadFiles,
  ) {
    const data = await this.testimonialsService.update(id, dto, files);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore soft-deleted testimonial (admin)' })
  @ApiOkResponse({ description: 'Testimonial restored successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.testimonialsService.restore(id);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft delete testimonial (admin)' })
  @ApiOkResponse({ description: 'Testimonial soft deleted successfully' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.testimonialsService.remove(id);
    return {
      statusCode: HttpStatus.OK,
    };
  }
}
