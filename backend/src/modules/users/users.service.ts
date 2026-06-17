import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, ILike, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { pageMeta, toPagination } from '../../common/utils/pagination';
import { AuditService } from '../audit/audit.service';
import { PasswordService } from '../auth/password.service';
import { Role } from '../rbac/role.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Role) private readonly roles: Repository<Role>,
    private readonly passwords: PasswordService,
    private readonly audit: AuditService,
  ) {}

  async list(user: AuthenticatedUser, query: PaginationQueryDto) {
    const { page, limit, skip } = toPagination(query);
    const where: Record<string, unknown> = user.isSuperAdmin ? {} : { tenantId: user.tenantId };
    if (query.search) {
      where.fullName = ILike(`%${query.search}%`);
    }
    const [rows, total] = await this.users.findAndCount({
      where,
      relations: { roles: true },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });
    return { rows, meta: pageMeta(total, page, limit) };
  }

  async create(actor: AuthenticatedUser, dto: CreateUserDto) {
    const tenantId = actor.isSuperAdmin ? dto.tenantId ?? actor.tenantId : actor.tenantId;
    if (!tenantId) {
      throw new BadRequestException('Tenant is required');
    }
    const roles = dto.roleIds?.length ? await this.roles.findBy({ id: In(dto.roleIds) }) : [];
    if (roles.some((role) => !actor.isSuperAdmin && role.tenantId !== tenantId)) {
      throw new BadRequestException('Invalid role assignment');
    }
    const saved = await this.users.save(
      this.users.create({
        tenantId,
        email: dto.email.toLowerCase(),
        passwordHash: await this.passwords.hash(dto.password),
        fullName: dto.fullName,
        phone: dto.phone ?? null,
        status: 'active',
        roles,
      }),
    );
    await this.audit.record({ user: actor, action: 'users.create', entityType: 'user', entityId: saved.id });
    return saved;
  }

  async get(actor: AuthenticatedUser, id: string) {
    const user = await this.users.findOne({ where: { id }, relations: { roles: true } });
    if (!user || (!actor.isSuperAdmin && user.tenantId !== actor.tenantId)) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async update(actor: AuthenticatedUser, id: string, dto: UpdateUserDto) {
    const user = await this.get(actor, id);
    Object.assign(user, {
      email: dto.email?.toLowerCase() ?? user.email,
      fullName: dto.fullName ?? user.fullName,
      phone: dto.phone ?? user.phone,
      status: dto.status ?? user.status,
    });
    const saved = await this.users.save(user);
    await this.audit.record({ user: actor, action: 'users.update', entityType: 'user', entityId: id });
    return saved;
  }

  async remove(actor: AuthenticatedUser, id: string) {
    const user = await this.get(actor, id);
    await this.users.softRemove(user);
    await this.audit.record({ user: actor, action: 'users.delete', entityType: 'user', entityId: id });
    return { success: true };
  }
}
