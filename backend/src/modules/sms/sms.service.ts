import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { Brandname } from '../brandnames/brandname.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { AuditService } from '../audit/audit.service';
import { BulkSendDto } from './dto/bulk-send.dto';
import { DeliveryWebhookDto } from './dto/delivery-webhook.dto';
import { QuickSendDto } from './dto/quick-send.dto';
import { SmsRepository } from './sms.repository';
import { SmsQueueService } from './sms-queue.service';
import { SMS_PROVIDER, SmsProvider } from './sms-provider.interface';

@Injectable()
export class SmsService {
  constructor(
    private readonly sms: SmsRepository,
    private readonly queue: SmsQueueService,
    @InjectRepository(Brandname) private readonly brandnames: Repository<Brandname>,
    @Inject(SMS_PROVIDER) private readonly provider: SmsProvider,
    private readonly audit: AuditService,
  ) {}

  async quickSend(user: AuthenticatedUser, dto: QuickSendDto) {
    if (!user.tenantId) {
      throw new BadRequestException('Tenant context is required');
    }
    const scheduledAt = dto.scheduleTime ? new Date(dto.scheduleTime) : null;
    if (scheduledAt && scheduledAt <= new Date()) {
      throw new BadRequestException('Schedule time must be in the future');
    }
    const brandname = await this.brandnames.findOneBy({ id: dto.brandnameId, tenantId: user.tenantId });
    if (!brandname || brandname.status !== 'approved') {
      throw new BadRequestException('Brandname must be approved before sending');
    }

    const message = await this.sms.createMessage({
      tenantId: user.tenantId,
      brandnameId: dto.brandnameId,
      receiverNumber: dto.receiverNumber,
      content: dto.content,
      status: 'pending',
      scheduledAt,
      createdBy: user.id,
    });
    await this.queue.enqueueSend(message.id, user.tenantId, scheduledAt);
    await this.audit.record({ user, action: 'sms.quick_send', entityType: 'sms_message', entityId: message.id });
    return message;
  }

  async bulkSend(user: AuthenticatedUser, dto: BulkSendDto) {
    if (!dto.content && dto.recipients.some((recipient) => !recipient.content)) {
      throw new BadRequestException('Content is required for every recipient');
    }
    const messages = [];
    for (const recipient of dto.recipients) {
      messages.push(
        await this.quickSend(user, {
          brandnameId: dto.brandnameId,
          receiverNumber: recipient.receiverNumber,
          content: recipient.content ?? dto.content!,
          scheduleTime: dto.scheduleTime,
        }),
      );
    }
    await this.audit.record({ user, action: 'sms.bulk_send', metadata: { count: messages.length } });
    return messages;
  }

  list(user: AuthenticatedUser) {
    if (!user.tenantId) {
      throw new BadRequestException('Tenant context is required');
    }
    return this.sms.listByTenant(user.tenantId);
  }

  async get(user: AuthenticatedUser, id: string) {
    if (!user.tenantId) {
      throw new BadRequestException('Tenant context is required');
    }
    return this.sms.findTenantMessage(user.tenantId, id);
  }

  async cancel(user: AuthenticatedUser, id: string) {
    const message = await this.get(user, id);
    if (!['pending', 'queued'].includes(message.status)) {
      throw new BadRequestException('Only pending or queued messages can be cancelled');
    }
    const updated = await this.sms.updateStatus(id, 'cancelled');
    await this.audit.record({ user, action: 'sms.cancel', entityType: 'sms_message', entityId: id });
    return updated;
  }

  async dispatch(messageId: string, tenantId: string) {
    const message = await this.sms.findTenantMessage(tenantId, messageId);
    if (['sent', 'delivered', 'cancelled'].includes(message.status)) {
      return message;
    }
    await this.sms.updateStatus(message.id, 'queued');
    try {
      const result = await this.provider.send({
        brandname: message.brandnameId,
        receiverNumber: message.receiverNumber,
        content: message.content,
        messageId: message.id,
      });
      return this.sms.updateStatus(message.id, 'sent', {
        providerMessageId: result.providerMessageId,
        sentAt: new Date(),
      });
    } catch (error) {
      await this.sms.updateStatus(message.id, 'failed', {
        failedAt: new Date(),
        errorMessage: error instanceof Error ? error.message : 'Provider dispatch failed',
      });
      throw error;
    }
  }

  async applyDeliveryWebhook(dto: DeliveryWebhookDto) {
    const patch =
      dto.status === 'delivered'
        ? { deliveredAt: new Date(), providerMessageId: dto.providerMessageId }
        : {
            failedAt: new Date(),
            providerMessageId: dto.providerMessageId,
            errorCode: dto.errorCode,
            errorMessage: dto.errorMessage,
          };
    return this.sms.updateStatus(dto.messageId, dto.status, patch);
  }
}
