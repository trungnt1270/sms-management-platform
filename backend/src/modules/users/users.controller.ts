import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { IdParamDto } from '../../common/dto/id-param.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  @RequirePermissions('users.manage')
  async list(@CurrentUser() user: AuthenticatedUser, @Query() query: PaginationQueryDto) {
    const result = await this.users.list(user, query);
    return { data: result.rows, meta: result.meta, error: null };
  }

  @Post()
  @RequirePermissions('users.manage')
  async create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateUserDto) {
    return { data: await this.users.create(user, dto), meta: {}, error: null };
  }

  @Get(':id')
  @RequirePermissions('users.manage')
  async get(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.users.get(user, params.id), meta: {}, error: null };
  }

  @Patch(':id')
  @RequirePermissions('users.manage')
  async update(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto, @Body() dto: UpdateUserDto) {
    return { data: await this.users.update(user, params.id, dto), meta: {}, error: null };
  }

  @Delete(':id')
  @RequirePermissions('users.manage')
  async remove(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.users.remove(user, params.id), meta: {}, error: null };
  }
}
