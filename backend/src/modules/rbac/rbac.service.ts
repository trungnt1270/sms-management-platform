import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.service';
import { User } from '../users/user.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { Permission } from './permission.entity';
import { Role } from './role.entity';

@Injectable()
export class RbacService {
  constructor(
    @InjectRepository(Role) private readonly roles: Repository<Role>,
    @InjectRepository(Permission) private readonly permissions: Repository<Permission>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly audit: AuditService,
  ) {}

  listPermissions() {
    return this.permissions.find({ order: { code: 'ASC' } });
  }

  async listRoles(user: AuthenticatedUser) {
    return this.roles.find({
      where: user.isSuperAdmin ? {} : { tenantId: user.tenantId ?? '' },
      relations: { permissions: true },
      order: { createdAt: 'DESC' },
    });
  }

  async createRole(user: AuthenticatedUser, dto: CreateRoleDto) {
    const tenantId = user.isSuperAdmin ? user.tenantId : user.tenantId;
    if (!tenantId && !user.isSuperAdmin) {
      throw new BadRequestException('Tenant context is required');
    }
    const role = this.roles.create({
      tenantId,
      name: dto.name,
      code: dto.code,
      isSystem: false,
      permissions: dto.permissionCodes?.length ? await this.findPermissions(dto.permissionCodes) : [],
    });
    const saved = await this.roles.save(role);
    await this.audit.record({ user, action: 'rbac.role.create', entityType: 'role', entityId: saved.id });
    return saved;
  }

  async getRole(user: AuthenticatedUser, id: string) {
    const role = await this.roles.findOne({ where: { id }, relations: { permissions: true } });
    if (!role || (!user.isSuperAdmin && role.tenantId !== user.tenantId)) {
      throw new NotFoundException('Role not found');
    }
    return role;
  }

  async updateRole(user: AuthenticatedUser, id: string, dto: UpdateRoleDto) {
    const role = await this.getRole(user, id);
    if (role.isSystem) {
      throw new BadRequestException('System roles cannot be updated');
    }
    Object.assign(role, { name: dto.name ?? role.name, code: dto.code ?? role.code });
    if (dto.permissionCodes) {
      role.permissions = await this.findPermissions(dto.permissionCodes);
    }
    const saved = await this.roles.save(role);
    await this.audit.record({ user, action: 'rbac.role.update', entityType: 'role', entityId: saved.id });
    return saved;
  }

  async deleteRole(user: AuthenticatedUser, id: string) {
    const role = await this.getRole(user, id);
    if (role.isSystem) {
      throw new BadRequestException('System roles cannot be deleted');
    }
    await this.roles.remove(role);
    await this.audit.record({ user, action: 'rbac.role.delete', entityType: 'role', entityId: id });
    return { success: true };
  }

  async assignPermissions(user: AuthenticatedUser, id: string, permissionCodes: string[]) {
    const role = await this.getRole(user, id);
    role.permissions = await this.findPermissions(permissionCodes);
    const saved = await this.roles.save(role);
    await this.audit.record({ user, action: 'rbac.role.assign_permissions', entityType: 'role', entityId: id });
    return saved;
  }

  async assignUserRoles(user: AuthenticatedUser, targetUserId: string, roleIds: string[]) {
    const target = await this.users.findOne({ where: { id: targetUserId }, relations: { roles: true } });
    if (!target || (!user.isSuperAdmin && target.tenantId !== user.tenantId)) {
      throw new NotFoundException('User not found');
    }
    const roles = await this.roles.findBy({ id: In(roleIds) });
    if (roles.length !== roleIds.length || roles.some((role) => !user.isSuperAdmin && role.tenantId !== user.tenantId)) {
      throw new BadRequestException('Invalid role assignment');
    }
    target.roles = roles;
    const saved = await this.users.save(target);
    await this.audit.record({ user, action: 'rbac.user.assign_roles', entityType: 'user', entityId: targetUserId });
    return saved;
  }

  private async findPermissions(codes: string[]) {
    const permissions = await this.permissions.findBy({ code: In(codes) });
    if (permissions.length !== codes.length) {
      throw new BadRequestException('One or more permissions are invalid');
    }
    return permissions;
  }
}
