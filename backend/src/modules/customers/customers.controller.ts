import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { IdParamDto } from '../../common/dto/id-param.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { CreateGroupDto } from './dto/create-group.dto';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@ApiTags('customers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('customers')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Get()
  @RequirePermissions('customers.view')
  async list(@CurrentUser() user: AuthenticatedUser, @Query() query: PaginationQueryDto) {
    const result = await this.customers.list(user, query);
    return { data: result.rows, meta: result.meta, error: null };
  }

  @Post()
  @RequirePermissions('customers.manage')
  async create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateCustomerDto) {
    return { data: await this.customers.create(user, dto), meta: {}, error: null };
  }

  @Get('groups')
  @RequirePermissions('customers.view')
  async groups(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.customers.listGroups(user), meta: {}, error: null };
  }

  @Post('groups')
  @RequirePermissions('customers.manage')
  async createGroup(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateGroupDto) {
    return { data: await this.customers.createGroup(user, dto), meta: {}, error: null };
  }

  @Get('tags')
  @RequirePermissions('customers.view')
  async tags(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.customers.listTags(user), meta: {}, error: null };
  }

  @Post('tags')
  @RequirePermissions('customers.manage')
  async createTag(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateTagDto) {
    return { data: await this.customers.createTag(user, dto), meta: {}, error: null };
  }

  @Get(':id')
  @RequirePermissions('customers.view')
  async get(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.customers.get(user, params.id), meta: {}, error: null };
  }

  @Patch(':id')
  @RequirePermissions('customers.manage')
  async update(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto, @Body() dto: UpdateCustomerDto) {
    return { data: await this.customers.update(user, params.id, dto), meta: {}, error: null };
  }

  @Delete(':id')
  @RequirePermissions('customers.manage')
  async remove(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.customers.remove(user, params.id), meta: {}, error: null };
  }
}
