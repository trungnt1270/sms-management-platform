import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { pageMeta, toPagination } from '../../common/utils/pagination';
import { AuditService } from '../audit/audit.service';
import { BrandnameHistory } from './brandname-history.entity';
import { Brandname } from './brandname.entity';
import { CreateBrandnameDto } from './dto/create-brandname.dto';
import { UpdateBrandnameDto } from './dto/update-brandname.dto';

@Injectable()
export class BrandnamesService {
  constructor(
    @InjectRepository(Brandname) private readonly brandnames: Repository<Brandname>,
    @InjectRepository(BrandnameHistory) private readonly history: Repository<BrandnameHistory>,
    private readonly audit: AuditService,
  ) {}

  async list(user: AuthenticatedUser, query: PaginationQueryDto) {
    const tenantId = this.tenant(user);
    const { page, limit, skip } = toPagination(query);
    const where = query.search ? { tenantId, name: ILike(`%${query.search}%`) } : { tenantId };
    const [rows, total] = await this.brandnames.findAndCount({ where, order: { createdAt: 'DESC' }, skip, take: limit });
    return { rows, meta: pageMeta(total, page, limit) };
  }

  async create(user: AuthenticatedUser, dto: CreateBrandnameDto) {
    const saved = await this.brandnames.save(
      this.brandnames.create({ tenantId: this.tenant(user), name: dto.name, status: 'pending', ownerUserId: user.id }),
    );
    await this.writeHistory(saved, null, 'pending', user, 'Created');
    await this.audit.record({ user, action: 'brandnames.create', entityType: 'brandname', entityId: saved.id });
    return saved;
  }

  async get(user: AuthenticatedUser, id: string) {
    const row = await this.brandnames.findOneBy({ id, tenantId: this.tenant(user) });
    if (!row) throw new NotFoundException('Brandname not found');
    return row;
  }

  async update(user: AuthenticatedUser, id: string, dto: UpdateBrandnameDto) {
    const row = await this.get(user, id);
    if (row.status === 'approved') throw new BadRequestException('Approved brandnames cannot be renamed');
    row.name = dto.name ?? row.name;
    const saved = await this.brandnames.save(row);
    await this.audit.record({ user, action: 'brandnames.update', entityType: 'brandname', entityId: id });
    return saved;
  }

  async remove(user: AuthenticatedUser, id: string) {
    const row = await this.get(user, id);
    await this.brandnames.softRemove(row);
    await this.audit.record({ user, action: 'brandnames.delete', entityType: 'brandname', entityId: id });
    return { success: true };
  }

  approve(user: AuthenticatedUser, id: string) {
    return this.transition(user, id, 'approved', 'Approved');
  }

  reject(user: AuthenticatedUser, id: string, reason: string) {
    return this.transition(user, id, 'rejected', reason);
  }

  suspend(user: AuthenticatedUser, id: string, reason = 'Suspended') {
    return this.transition(user, id, 'suspended', reason);
  }

  async getHistory(user: AuthenticatedUser, id: string) {
    await this.get(user, id);
    return this.history.find({ where: { brandnameId: id }, order: { createdAt: 'DESC' } });
  }

  private async transition(user: AuthenticatedUser, id: string, status: Brandname['status'], reason: string) {
    const row = await this.get(user, id);
    const from = row.status;
    row.status = status;
    const saved = await this.brandnames.save(row);
    await this.writeHistory(saved, from, status, user, reason);
    await this.audit.record({
      user,
      action: `brandnames.${status}`,
      entityType: 'brandname',
      entityId: id,
      metadata: { from, to: status, reason },
    });
    return saved;
  }

  private async writeHistory(
    brandname: Brandname,
    fromStatus: string | null,
    toStatus: string,
    user: AuthenticatedUser,
    reason: string,
  ) {
    await this.history.save(
      this.history.create({ brandnameId: brandname.id, fromStatus, toStatus, changedBy: user.id, reason }),
    );
  }

  private tenant(user: AuthenticatedUser) {
    if (!user.tenantId) throw new BadRequestException('Tenant context is required');
    return user.tenantId;
  }
}
