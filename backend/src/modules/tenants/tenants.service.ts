import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { pageMeta, toPagination } from '../../common/utils/pagination';
import { AuditService } from '../audit/audit.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { Tenant } from './tenant.entity';

@Injectable()
export class TenantsService {
  constructor(
    @InjectRepository(Tenant) private readonly tenants: Repository<Tenant>,
    private readonly audit: AuditService,
  ) {}

  async list(user: AuthenticatedUser, query: PaginationQueryDto) {
    const { page, limit, skip } = toPagination(query);
    const where = query.search ? { name: ILike(`%${query.search}%`) } : {};
    const [rows, total] = await this.tenants.findAndCount({ where, order: { createdAt: 'DESC' }, skip, take: limit });
    await this.audit.record({ user, action: 'tenants.list' });
    return { rows, meta: pageMeta(total, page, limit) };
  }

  async create(user: AuthenticatedUser, dto: CreateTenantDto) {
    const saved = await this.tenants.save(this.tenants.create({ name: dto.name, code: dto.code, status: 'active' }));
    await this.audit.record({ user, action: 'tenants.create', entityType: 'tenant', entityId: saved.id });
    return saved;
  }

  async get(user: AuthenticatedUser, id: string) {
    const row = await this.tenants.findOneBy({ id });
    if (!row) throw new NotFoundException('Tenant not found');
    await this.audit.record({ user, action: 'tenants.get', entityType: 'tenant', entityId: id });
    return row;
  }

  async update(user: AuthenticatedUser, id: string, dto: UpdateTenantDto) {
    const row = await this.get(user, id);
    row.name = dto.name ?? row.name;
    row.status = dto.status ?? row.status;
    const saved = await this.tenants.save(row);
    await this.audit.record({ user, action: 'tenants.update', entityType: 'tenant', entityId: id });
    return saved;
  }

  async remove(user: AuthenticatedUser, id: string) {
    const row = await this.get(user, id);
    row.status = 'disabled';
    await this.tenants.save(row);
    await this.audit.record({ user, action: 'tenants.delete', entityType: 'tenant', entityId: id });
    return { success: true };
  }
}
