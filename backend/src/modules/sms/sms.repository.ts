import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SmsMessage, SmsStatus } from './sms-message.entity';

@Injectable()
export class SmsRepository {
  constructor(@InjectRepository(SmsMessage) private readonly repo: Repository<SmsMessage>) {}

  createMessage(data: Partial<SmsMessage>) {
    return this.repo.save(this.repo.create(data));
  }

  async findTenantMessage(tenantId: string, id: string) {
    const message = await this.repo.findOneBy({ tenantId, id });
    if (!message) {
      throw new NotFoundException('SMS message not found');
    }
    return message;
  }

  async updateStatus(id: string, status: SmsStatus, patch: Partial<SmsMessage> = {}) {
    await this.repo.update(id, { status, ...patch });
    return this.repo.findOneByOrFail({ id });
  }

  listByTenant(tenantId: string) {
    return this.repo.find({ where: { tenantId }, order: { createdAt: 'DESC' }, take: 100 });
  }

  findByProviderMessageId(providerMessageId: string) {
    return this.repo.findOneBy({ providerMessageId });
  }
}
