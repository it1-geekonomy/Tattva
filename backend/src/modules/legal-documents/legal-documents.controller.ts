import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ApiTagsConst } from '../../common/constants/api-tags';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { LegalDocumentType } from '../../common/enums/legal-document-type.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import { CreateLegalDocumentDto } from './dto/create-legal-document.dto';
import { QueryLegalDocumentsDto } from './dto/query-legal-documents.dto';
import { UpdateLegalDocumentDto } from './dto/update-legal-document.dto';
import { LegalDocumentsService } from './legal-documents.service';

const UNAUTHORIZED = {
  description: 'Missing, invalid, or expired bearer token',
};

@ApiTags(ApiTagsConst.LEGAL_DOCUMENTS)
@Controller('legal-documents')
export class LegalDocumentsController {
  constructor(private readonly legalDocumentsService: LegalDocumentsService) {}

  @Public()
  @Get('public/:type')
  @ApiOperation({
    summary: 'Get published legal document by type (public)',
  })
  @ApiParam({
    name: 'type',
    enum: LegalDocumentType,
    description: 'Legal document type',
  })
  @ApiOkResponse({
    description: 'Published legal document for the requested type (or null)',
  })
  async findPublished(
    @Param('type', new ParseEnumPipe(LegalDocumentType))
    type: LegalDocumentType,
  ) {
    const data = await this.legalDocumentsService.findPublished(type);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Post()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create legal document (admin)' })
  @ApiCreatedResponse({ description: 'Legal document created successfully' })
  @ApiConflictResponse({
    description: 'A published document of this type already exists',
  })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async create(@Body() dto: CreateLegalDocumentDto) {
    const data = await this.legalDocumentsService.create(dto);
    return {
      statusCode: HttpStatus.CREATED,
      data,
    };
  }

  @Get()
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List legal documents with pagination (admin)' })
  @ApiOkResponse({ description: 'Paginated list of legal documents' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findAll(@Query() query: QueryLegalDocumentsDto) {
    const result = await this.legalDocumentsService.findAll(query);
    return {
      statusCode: HttpStatus.OK,
      ...result,
    };
  }

  @Get('deleted')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'List recently deleted legal documents (CMS trash)',
  })
  @ApiOkResponse({ description: 'Paginated trash list of legal documents' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findDeleted(@Query() query: QueryLegalDocumentsDto) {
    const result = await this.legalDocumentsService.findDeleted(query);
    return {
      statusCode: HttpStatus.OK,
      ...result,
    };
  }

  @Get(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get legal document by id (admin)' })
  @ApiOkResponse({ description: 'Legal document details' })
  @ApiNotFoundResponse({ description: 'Legal document not found' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.legalDocumentsService.findOne(id);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update legal document (admin)' })
  @ApiOkResponse({ description: 'Legal document updated successfully' })
  @ApiNotFoundResponse({ description: 'Legal document not found' })
  @ApiConflictResponse({
    description: 'A published document of this type already exists',
  })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateLegalDocumentDto,
  ) {
    const data = await this.legalDocumentsService.update(id, dto);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Patch(':id/restore')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Restore soft-deleted legal document (admin)' })
  @ApiOkResponse({ description: 'Legal document restored successfully' })
  @ApiNotFoundResponse({ description: 'Legal document not found' })
  @ApiConflictResponse({
    description: 'A published document of this type already exists',
  })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async restore(@Param('id', ParseUUIDPipe) id: string) {
    const data = await this.legalDocumentsService.restore(id);
    return {
      statusCode: HttpStatus.OK,
      data,
    };
  }

  @Delete(':id')
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Soft delete legal document (admin)' })
  @ApiOkResponse({ description: 'Legal document soft deleted successfully' })
  @ApiNotFoundResponse({ description: 'Legal document not found' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.legalDocumentsService.remove(id);
    return {
      statusCode: HttpStatus.OK,
    };
  }
}
