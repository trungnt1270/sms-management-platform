import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { IdParamDto } from '../../common/dto/id-param.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CreateTemplateDto } from './dto/create-template.dto';
import { PreviewTemplateDto } from './dto/preview-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';
import { TemplatesService } from './templates.service';

@ApiTags('templates')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('templates')
export class TemplatesController {
  constructor(private readonly templates: TemplatesService) {}

  @Get()
  @RequirePermissions('templates.view')
  async list(@CurrentUser() user: AuthenticatedUser, @Query() query: PaginationQueryDto) {
    const result = await this.templates.list(user, query);
    return { data: result.rows, meta: result.meta, error: null };
  }

  @Post()
  @RequirePermissions('templates.create')
  async create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateTemplateDto) {
    return { data: await this.templates.create(user, dto), meta: {}, error: null };
  }

  @Get(':id')
  @RequirePermissions('templates.view')
  async get(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.templates.get(user, params.id), meta: {}, error: null };
  }

  @Patch(':id')
  @RequirePermissions('templates.create')
  async update(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto, @Body() dto: UpdateTemplateDto) {
    return { data: await this.templates.update(user, params.id, dto), meta: {}, error: null };
  }

  @Delete(':id')
  @RequirePermissions('templates.create')
  async remove(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.templates.remove(user, params.id), meta: {}, error: null };
  }

  @Post(':id/approve')
  @RequirePermissions('templates.approve')
  async approve(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.templates.approve(user, params.id), meta: {}, error: null };
  }

  @Post(':id/reject')
  @RequirePermissions('templates.approve')
  async reject(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.templates.reject(user, params.id), meta: {}, error: null };
  }

  @Post(':id/preview')
  @RequirePermissions('templates.view')
  async preview(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto, @Body() dto: PreviewTemplateDto) {
    return { data: await this.templates.preview(user, params.id, dto), meta: {}, error: null };
  }
}
