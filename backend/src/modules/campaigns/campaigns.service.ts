import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { pageMeta, toPagination } from '../../common/utils/pagination';
import { AuditService } from '../audit/audit.service';
import { SmsTemplate } from '../templates/sms-template.entity';
import { SmsService } from '../sms/sms.service';
import { AddRecipientsDto } from './dto/add-recipients.dto';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { CampaignRecipient } from './campaign-recipient.entity';
import { Campaign } from './campaign.entity';

@Injectable()
export class CampaignsService {
  constructor(
    @InjectRepository(Campaign) private readonly campaigns: Repository<Campaign>,
    @InjectRepository(CampaignRecipient) private readonly recipients: Repository<CampaignRecipient>,
    @InjectRepository(SmsTemplate) private readonly templates: Repository<SmsTemplate>,
    private readonly sms: SmsService,
    private readonly audit: AuditService,
  ) {}

  async list(user: AuthenticatedUser, query: PaginationQueryDto) {
    const { page, limit, skip } = toPagination(query);
    const [rows, total] = await this.campaigns.findAndCount({
      where: { tenantId: this.tenant(user) },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });
    return { rows, meta: pageMeta(total, page, limit) };
  }

  async create(user: AuthenticatedUser, dto: CreateCampaignDto) {
    const saved = await this.campaigns.save(
      this.campaigns.create({
        tenantId: this.tenant(user),
        name: dto.name,
        brandnameId: dto.brandnameId,
        templateId: dto.templateId ?? null,
        scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : null,
        status: 'draft',
      }),
    );
    await this.audit.record({ user, action: 'campaigns.create', entityType: 'campaign', entityId: saved.id });
    return saved;
  }

  async get(user: AuthenticatedUser, id: string) {
    const row = await this.campaigns.findOneBy({ id, tenantId: this.tenant(user) });
    if (!row) throw new NotFoundException('Campaign not found');
    return row;
  }

  async update(user: AuthenticatedUser, id: string, dto: UpdateCampaignDto) {
    const row = await this.get(user, id);
    if (!['draft', 'pending'].includes(row.status)) throw new BadRequestException('Campaign cannot be edited');
    Object.assign(row, {
      name: dto.name ?? row.name,
      brandnameId: dto.brandnameId ?? row.brandnameId,
      templateId: dto.templateId ?? row.templateId,
      scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : row.scheduledAt,
    });
    const saved = await this.campaigns.save(row);
    await this.audit.record({ user, action: 'campaigns.update', entityType: 'campaign', entityId: id });
    return saved;
  }

  async addRecipients(user: AuthenticatedUser, id: string, dto: AddRecipientsDto) {
    await this.get(user, id);
    const rows = await this.recipients.save(
      dto.recipients.map((recipient) =>
        this.recipients.create({
          campaignId: id,
          customerId: recipient.customerId ?? null,
          phoneNumber: recipient.phoneNumber,
          variables: recipient.variables ?? {},
          status: 'pending',
        }),
      ),
    );
    await this.audit.record({ user, action: 'campaigns.recipients.add', entityType: 'campaign', entityId: id, metadata: { count: rows.length } });
    return rows;
  }

  async schedule(user: AuthenticatedUser, id: string) {
    const campaign = await this.get(user, id);
    const rows = await this.recipients.findBy({ campaignId: id });
    if (!rows.length) throw new BadRequestException('Campaign has no recipients');
    const template = campaign.templateId ? await this.templates.findOneBy({ id: campaign.templateId, tenantId: campaign.tenantId }) : null;
    if (campaign.templateId && (!template || template.status !== 'approved')) {
      throw new BadRequestException('Campaign template must be approved');
    }
    campaign.status = 'running';
    campaign.startedAt = new Date();
    await this.campaigns.save(campaign);
    for (const row of rows) {
      const content = template ? this.render(template.content, row.variables) : String(row.variables.content ?? '');
      if (!content) throw new BadRequestException(`Recipient ${row.id} has no message content`);
      const message = await this.sms.quickSend(user, {
        brandnameId: campaign.brandnameId,
        receiverNumber: row.phoneNumber,
        content,
        scheduleTime: campaign.scheduledAt?.toISOString(),
      });
      row.smsMessageId = message.id;
      row.status = 'queued';
      await this.recipients.save(row);
    }
    campaign.status = 'completed';
    campaign.completedAt = new Date();
    const saved = await this.campaigns.save(campaign);
    await this.audit.record({ user, action: 'campaigns.schedule', entityType: 'campaign', entityId: id });
    return saved;
  }

  async cancel(user: AuthenticatedUser, id: string) {
    const campaign = await this.get(user, id);
    campaign.status = 'cancelled';
    const saved = await this.campaigns.save(campaign);
    await this.audit.record({ user, action: 'campaigns.cancel', entityType: 'campaign', entityId: id });
    return saved;
  }

  async statistics(user: AuthenticatedUser, id: string) {
    await this.get(user, id);
    const rows = await this.recipients.findBy({ campaignId: id });
    const byStatus = rows.reduce<Record<string, number>>((acc, row) => {
      acc[row.status] = (acc[row.status] ?? 0) + 1;
      return acc;
    }, {});
    return { total: rows.length, byStatus };
  }

  private render(content: string, variables: Record<string, string>) {
    return content.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key: string) => variables[key] ?? '');
  }

  private tenant(user: AuthenticatedUser) {
    if (!user.tenantId) throw new BadRequestException('Tenant context is required');
    return user.tenantId;
  }
}
