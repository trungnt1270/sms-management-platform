import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { pageMeta, toPagination } from '../../common/utils/pagination';
import { AuditService } from '../audit/audit.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { PreviewTemplateDto } from './dto/preview-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';
import { SmsTemplate } from './sms-template.entity';

@Injectable()
export class TemplatesService {
  constructor(
    @InjectRepository(SmsTemplate) private readonly templates: Repository<SmsTemplate>,
    private readonly audit: AuditService,
  ) {}

  async list(user: AuthenticatedUser, query: PaginationQueryDto) {
    const tenantId = this.tenant(user);
    const { page, limit, skip } = toPagination(query);
    const where = query.search ? { tenantId, name: ILike(`%${query.search}%`) } : { tenantId };
    const [rows, total] = await this.templates.findAndCount({ where, order: { createdAt: 'DESC' }, skip, take: limit });
    return { rows, meta: pageMeta(total, page, limit) };
  }

  async create(user: AuthenticatedUser, dto: CreateTemplateDto) {
    const saved = await this.templates.save(
      this.templates.create({
        tenantId: this.tenant(user),
        name: dto.name,
        content: dto.content,
        variables: this.extractVariables(dto.content),
        status: 'pending',
      }),
    );
    await this.audit.record({ user, action: 'templates.create', entityType: 'sms_template', entityId: saved.id });
    return saved;
  }

  async get(user: AuthenticatedUser, id: string) {
    const row = await this.templates.findOneBy({ id, tenantId: this.tenant(user) });
    if (!row) throw new NotFoundException('Template not found');
    return row;
  }

  async update(user: AuthenticatedUser, id: string, dto: UpdateTemplateDto) {
    const row = await this.get(user, id);
    row.name = dto.name ?? row.name;
    row.content = dto.content ?? row.content;
    row.variables = dto.content ? this.extractVariables(dto.content) : row.variables;
    row.status = 'pending';
    const saved = await this.templates.save(row);
    await this.audit.record({ user, action: 'templates.update', entityType: 'sms_template', entityId: id });
    return saved;
  }

  async remove(user: AuthenticatedUser, id: string) {
    const row = await this.get(user, id);
    await this.templates.remove(row);
    await this.audit.record({ user, action: 'templates.delete', entityType: 'sms_template', entityId: id });
    return { success: true };
  }

  async approve(user: AuthenticatedUser, id: string) {
    const row = await this.get(user, id);
    row.status = 'approved';
    const saved = await this.templates.save(row);
    await this.audit.record({ user, action: 'templates.approve', entityType: 'sms_template', entityId: id });
    return saved;
  }

  async reject(user: AuthenticatedUser, id: string) {
    const row = await this.get(user, id);
    row.status = 'rejected';
    const saved = await this.templates.save(row);
    await this.audit.record({ user, action: 'templates.reject', entityType: 'sms_template', entityId: id });
    return saved;
  }

  async preview(user: AuthenticatedUser, id: string, dto: PreviewTemplateDto) {
    const row = await this.get(user, id);
    const missing = row.variables.filter((key) => dto.variables[key] === undefined);
    if (missing.length) throw new BadRequestException(`Missing variables: ${missing.join(', ')}`);
    const content = row.content.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key: string) => dto.variables[key] ?? '');
    await this.audit.record({ user, action: 'templates.preview', entityType: 'sms_template', entityId: id });
    return { content, variables: row.variables };
  }

  private extractVariables(content: string) {
    return Array.from(new Set([...content.matchAll(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g)].map((match) => match[1])));
  }

  private tenant(user: AuthenticatedUser) {
    if (!user.tenantId) throw new BadRequestException('Tenant context is required');
    return user.tenantId;
  }
}
