import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditModule } from '../audit/audit.module';
import { SmsModule } from '../sms/sms.module';
import { SmsTemplate } from '../templates/sms-template.entity';
import { CampaignRecipient } from './campaign-recipient.entity';
import { Campaign } from './campaign.entity';
import { CampaignsController } from './campaigns.controller';
import { CampaignsService } from './campaigns.service';

@Module({
  imports: [TypeOrmModule.forFeature([Campaign, CampaignRecipient, SmsTemplate]), SmsModule, AuditModule],
  controllers: [CampaignsController],
  providers: [CampaignsService],
  exports: [TypeOrmModule],
})
export class CampaignsModule {}
