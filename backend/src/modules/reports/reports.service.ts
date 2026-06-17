import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { AuditService } from '../audit/audit.service';
import { Brandname } from '../brandnames/brandname.entity';
import { Campaign } from '../campaigns/campaign.entity';
import { Customer } from '../customers/customer.entity';
import { SmsMessage } from '../sms/sms-message.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(SmsMessage) private readonly messages: Repository<SmsMessage>,
    @InjectRepository(Campaign) private readonly campaigns: Repository<Campaign>,
    @InjectRepository(Customer) private readonly customers: Repository<Customer>,
    @InjectRepository(Brandname) private readonly brandnames: Repository<Brandname>,
    private readonly audit: AuditService,
  ) {}

  async dashboard(user: AuthenticatedUser) {
    const tenantId = this.tenant(user);
    const now = new Date();
    const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const [sentToday, sentThisMonth, delivered, failed, total, topCustomers, topBrandnames] = await Promise.all([
      this.messages.count({ where: { tenantId, createdAt: Between(todayStart, now) } }),
      this.messages.count({ where: { tenantId, createdAt: Between(monthStart, now) } }),
      this.messages.count({ where: { tenantId, status: 'delivered' } }),
      this.messages.count({ where: { tenantId, status: 'failed' } }),
      this.messages.count({ where: { tenantId } }),
      this.customers.find({ where: { tenantId }, order: { createdAt: 'DESC' }, take: 5 }),
      this.brandnames.find({ where: { tenantId }, order: { createdAt: 'DESC' }, take: 5 }),
    ]);
    await this.audit.record({ user, action: 'reports.dashboard.view' });
    return {
      smsSentToday: sentToday,
      smsSentThisMonth: sentThisMonth,
      deliveryRate: total ? Math.round((delivered / total) * 10000) / 100 : 0,
      failedRate: total ? Math.round((failed / total) * 10000) / 100 : 0,
      topCustomers,
      topBrandnames,
    };
  }

  async smsTraffic(user: AuthenticatedUser) {
    await this.audit.record({ user, action: 'reports.sms_traffic.view' });
    return this.messages.find({ where: { tenantId: this.tenant(user) }, order: { createdAt: 'DESC' }, take: 500 });
  }

  async campaignReport(user: AuthenticatedUser) {
    await this.audit.record({ user, action: 'reports.campaigns.view' });
    return this.campaigns.find({ where: { tenantId: this.tenant(user) }, order: { createdAt: 'DESC' }, take: 500 });
  }

  async customerUsage(user: AuthenticatedUser) {
    await this.audit.record({ user, action: 'reports.customer_usage.view' });
    return this.customers.find({ where: { tenantId: this.tenant(user) }, order: { createdAt: 'DESC' }, take: 500 });
  }

  async delivery(user: AuthenticatedUser) {
    await this.audit.record({ user, action: 'reports.delivery.view' });
    return this.messages.find({ where: { tenantId: this.tenant(user) }, order: { createdAt: 'DESC' }, take: 500 });
  }

  async revenue(user: AuthenticatedUser) {
    const messages = await this.messages.count({ where: { tenantId: this.tenant(user) } });
    await this.audit.record({ user, action: 'reports.revenue.view' });
    return { messages, estimatedRevenue: messages * 0.01, currency: 'USD' };
  }

  async export(user: AuthenticatedUser, type: string) {
    const data =
      type === 'campaigns'
        ? await this.campaignReport(user)
        : type === 'customer-usage'
          ? await this.customerUsage(user)
          : await this.smsTraffic(user);
    await this.audit.record({ user, action: 'reports.export', metadata: { type, count: Array.isArray(data) ? data.length : 1 } });
    return { format: 'json', data };
  }

  private tenant(user: AuthenticatedUser) {
    if (!user.tenantId) throw new BadRequestException('Tenant context is required');
    return user.tenantId;
  }
}
