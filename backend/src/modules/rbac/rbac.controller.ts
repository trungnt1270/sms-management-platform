import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { IdParamDto } from '../../common/dto/id-param.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import { AssignUserRolesDto } from './dto/assign-user-roles.dto';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { RbacService } from './rbac.service';

@ApiTags('rbac')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller()
export class RbacController {
  constructor(private readonly rbac: RbacService) {}

  @Get('permissions')
  @RequirePermissions('permissions.view')
  async permissions() {
    return { data: await this.rbac.listPermissions(), meta: {}, error: null };
  }

  @Get('roles')
  @RequirePermissions('roles.manage')
  async roles(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.rbac.listRoles(user), meta: {}, error: null };
  }

  @Post('roles')
  @RequirePermissions('roles.manage')
  async createRole(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateRoleDto) {
    return { data: await this.rbac.createRole(user, dto), meta: {}, error: null };
  }

  @Get('roles/:id')
  @RequirePermissions('roles.manage')
  async getRole(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.rbac.getRole(user, params.id), meta: {}, error: null };
  }

  @Patch('roles/:id')
  @RequirePermissions('roles.manage')
  async updateRole(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto, @Body() dto: UpdateRoleDto) {
    return { data: await this.rbac.updateRole(user, params.id, dto), meta: {}, error: null };
  }

  @Delete('roles/:id')
  @RequirePermissions('roles.manage')
  async deleteRole(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.rbac.deleteRole(user, params.id), meta: {}, error: null };
  }

  @Put('roles/:id/permissions')
  @RequirePermissions('roles.manage')
  async assignPermissions(
    @CurrentUser() user: AuthenticatedUser,
    @Param() params: IdParamDto,
    @Body() dto: AssignPermissionsDto,
  ) {
    return { data: await this.rbac.assignPermissions(user, params.id, dto.permissionCodes), meta: {}, error: null };
  }

  @Put('users/:id/roles')
  @RequirePermissions('users.manage')
  async assignUserRoles(
    @CurrentUser() user: AuthenticatedUser,
    @Param() params: IdParamDto,
    @Body() dto: AssignUserRolesDto,
  ) {
    return { data: await this.rbac.assignUserRoles(user, params.id, dto.roleIds), meta: {}, error: null };
  }
}
