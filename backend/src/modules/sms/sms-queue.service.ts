import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';

export const SMS_SEND_QUEUE = 'sms-send';

@Injectable()
export class SmsQueueService {
  constructor(@InjectQueue(SMS_SEND_QUEUE) private readonly queue: Queue) {}

  async enqueueSend(messageId: string, tenantId: string, scheduledAt?: Date | null) {
    const delay = scheduledAt ? Math.max(0, scheduledAt.getTime() - Date.now()) : 0;
    await this.queue.add(
      'send',
      { messageId, tenantId },
      {
        jobId: messageId,
        delay,
        attempts: 5,
        backoff: { type: 'exponential', delay: 30_000 },
        removeOnComplete: 1000,
        removeOnFail: false,
      },
    );
  }
}
