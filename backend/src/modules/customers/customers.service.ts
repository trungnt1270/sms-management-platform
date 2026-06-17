import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { pageMeta, toPagination } from '../../common/utils/pagination';
import { AuditService } from '../audit/audit.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { CreateGroupDto } from './dto/create-group.dto';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { CustomerGroup } from './customer-group.entity';
import { Customer } from './customer.entity';
import { Tag } from './tag.entity';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer) private readonly customers: Repository<Customer>,
    @InjectRepository(CustomerGroup) private readonly groups: Repository<CustomerGroup>,
    @InjectRepository(Tag) private readonly tags: Repository<Tag>,
    private readonly audit: AuditService,
  ) {}

  async list(user: AuthenticatedUser, query: PaginationQueryDto) {
    const tenantId = this.tenant(user);
    const { page, limit, skip } = toPagination(query);
    const where = query.search ? { tenantId, fullName: ILike(`%${query.search}%`) } : { tenantId };
    const [rows, total] = await this.customers.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });
    return { rows, meta: pageMeta(total, page, limit) };
  }

  async create(user: AuthenticatedUser, dto: CreateCustomerDto) {
    const saved = await this.customers.save(
      this.customers.create({
        tenantId: this.tenant(user),
        fullName: dto.fullName,
        phoneNumber: dto.phoneNumber,
        email: dto.email ?? null,
        company: dto.company ?? null,
      }),
    );
    await this.audit.record({ user, action: 'customers.create', entityType: 'customer', entityId: saved.id });
    return saved;
  }

  async get(user: AuthenticatedUser, id: string) {
    const row = await this.customers.findOneBy({ id, tenantId: this.tenant(user) });
    if (!row) throw new NotFoundException('Customer not found');
    return row;
  }

  async update(user: AuthenticatedUser, id: string, dto: UpdateCustomerDto) {
    const row = await this.get(user, id);
    Object.assign(row, {
      fullName: dto.fullName ?? row.fullName,
      phoneNumber: dto.phoneNumber ?? row.phoneNumber,
      email: dto.email ?? row.email,
      company: dto.company ?? row.company,
    });
    const saved = await this.customers.save(row);
    await this.audit.record({ user, action: 'customers.update', entityType: 'customer', entityId: id });
    return saved;
  }

  async remove(user: AuthenticatedUser, id: string) {
    const row = await this.get(user, id);
    await this.customers.softRemove(row);
    await this.audit.record({ user, action: 'customers.delete', entityType: 'customer', entityId: id });
    return { success: true };
  }

  async listGroups(user: AuthenticatedUser) {
    return this.groups.find({ where: { tenantId: this.tenant(user) }, order: { name: 'ASC' } });
  }

  async createGroup(user: AuthenticatedUser, dto: CreateGroupDto) {
    const saved = await this.groups.save(this.groups.create({ tenantId: this.tenant(user), name: dto.name }));
    await this.audit.record({ user, action: 'customers.group.create', entityType: 'customer_group', entityId: saved.id });
    return saved;
  }

  async listTags(user: AuthenticatedUser) {
    return this.tags.find({ where: { tenantId: this.tenant(user) }, order: { name: 'ASC' } });
  }

  async createTag(user: AuthenticatedUser, dto: CreateTagDto) {
    const saved = await this.tags.save(this.tags.create({ tenantId: this.tenant(user), name: dto.name }));
    await this.audit.record({ user, action: 'customers.tag.create', entityType: 'tag', entityId: saved.id });
    return saved;
  }

  private tenant(user: AuthenticatedUser) {
    if (!user.tenantId) throw new BadRequestException('Tenant context is required');
    return user.tenantId;
  }
}
