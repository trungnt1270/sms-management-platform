import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditModule } from '../audit/audit.module';
import { Brandname } from '../brandnames/brandname.entity';
import { Campaign } from '../campaigns/campaign.entity';
import { Customer } from '../customers/customer.entity';
import { SmsMessage } from '../sms/sms-message.entity';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';

@Module({
  imports: [TypeOrmModule.forFeature([SmsMessage, Campaign, Customer, Brandname]), AuditModule],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
