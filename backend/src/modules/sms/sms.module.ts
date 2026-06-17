import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditModule } from '../audit/audit.module';
import { Brandname } from '../brandnames/brandname.entity';
import { HttpSmsProvider } from './http-sms.provider';
import { SMS_PROVIDER } from './sms-provider.interface';
import { SmsController } from './sms.controller';
import { SmsMessage } from './sms-message.entity';
import { SmsProcessor } from './sms.processor';
import { SmsQueueService, SMS_SEND_QUEUE } from './sms-queue.service';
import { SmsRepository } from './sms.repository';
import { SmsService } from './sms.service';

@Module({
  imports: [TypeOrmModule.forFeature([SmsMessage, Brandname]), BullModule.registerQueue({ name: SMS_SEND_QUEUE }), AuditModule],
  controllers: [SmsController],
  providers: [
    SmsRepository,
    SmsQueueService,
    SmsService,
    SmsProcessor,
    HttpSmsProvider,
    { provide: SMS_PROVIDER, useExisting: HttpSmsProvider },
  ],
  exports: [SmsService],
})
export class SmsModule {}
