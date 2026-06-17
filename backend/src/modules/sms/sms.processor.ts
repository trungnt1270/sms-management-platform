import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { SMS_SEND_QUEUE } from './sms-queue.service';
import { SmsService } from './sms.service';

@Processor(SMS_SEND_QUEUE)
export class SmsProcessor extends WorkerHost {
  private readonly logger = new Logger(SmsProcessor.name);

  constructor(private readonly sms: SmsService) {
    super();
  }

  async process(job: Job<{ messageId: string; tenantId: string }>) {
    this.logger.log(`Dispatching SMS message ${job.data.messageId}`);
    return this.sms.dispatch(job.data.messageId, job.data.tenantId);
  }
}
