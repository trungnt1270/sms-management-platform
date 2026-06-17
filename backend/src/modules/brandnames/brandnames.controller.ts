import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { IdParamDto } from '../../common/dto/id-param.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { BrandnamesService } from './brandnames.service';
import { CreateBrandnameDto } from './dto/create-brandname.dto';
import { RejectBrandnameDto } from './dto/reject-brandname.dto';
import { UpdateBrandnameDto } from './dto/update-brandname.dto';

@ApiTags('brandnames')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('brandnames')
export class BrandnamesController {
  constructor(private readonly brandnames: BrandnamesService) {}

  @Get()
  @RequirePermissions('brandnames.view')
  async list(@CurrentUser() user: AuthenticatedUser, @Query() query: PaginationQueryDto) {
    const result = await this.brandnames.list(user, query);
    return { data: result.rows, meta: result.meta, error: null };
  }

  @Post()
  @RequirePermissions('brandnames.create')
  async create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateBrandnameDto) {
    return { data: await this.brandnames.create(user, dto), meta: {}, error: null };
  }

  @Get(':id')
  @RequirePermissions('brandnames.view')
  async get(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.brandnames.get(user, params.id), meta: {}, error: null };
  }

  @Patch(':id')
  @RequirePermissions('brandnames.create')
  async update(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto, @Body() dto: UpdateBrandnameDto) {
    return { data: await this.brandnames.update(user, params.id, dto), meta: {}, error: null };
  }

  @Delete(':id')
  @RequirePermissions('brandnames.create')
  async remove(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.brandnames.remove(user, params.id), meta: {}, error: null };
  }

  @Post(':id/approve')
  @RequirePermissions('brandnames.approve')
  async approve(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.brandnames.approve(user, params.id), meta: {}, error: null };
  }

  @Post(':id/reject')
  @RequirePermissions('brandnames.approve')
  async reject(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto, @Body() dto: RejectBrandnameDto) {
    return { data: await this.brandnames.reject(user, params.id, dto.reason), meta: {}, error: null };
  }

  @Post(':id/suspend')
  @RequirePermissions('brandnames.approve')
  async suspend(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto, @Body() dto: Partial<RejectBrandnameDto>) {
    return { data: await this.brandnames.suspend(user, params.id, dto.reason), meta: {}, error: null };
  }

  @Get(':id/history')
  @RequirePermissions('brandnames.view')
  async history(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.brandnames.getHistory(user, params.id), meta: {}, error: null };
  }
}
