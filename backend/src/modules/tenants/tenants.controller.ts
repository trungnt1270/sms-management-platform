import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { IdParamDto } from '../../common/dto/id-param.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { TenantsService } from './tenants.service';

@ApiTags('tenants')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenants: TenantsService) {}

  @Get()
  @RequirePermissions('tenants.manage')
  async list(@CurrentUser() user: AuthenticatedUser, @Query() query: PaginationQueryDto) {
    const result = await this.tenants.list(user, query);
    return { data: result.rows, meta: result.meta, error: null };
  }

  @Post()
  @RequirePermissions('tenants.manage')
  async create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateTenantDto) {
    return { data: await this.tenants.create(user, dto), meta: {}, error: null };
  }

  @Get(':id')
  @RequirePermissions('tenants.manage')
  async get(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.tenants.get(user, params.id), meta: {}, error: null };
  }

  @Patch(':id')
  @RequirePermissions('tenants.manage')
  async update(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto, @Body() dto: UpdateTenantDto) {
    return { data: await this.tenants.update(user, params.id, dto), meta: {}, error: null };
  }

  @Delete(':id')
  @RequirePermissions('tenants.manage')
  async remove(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.tenants.remove(user, params.id), meta: {}, error: null };
  }
}
