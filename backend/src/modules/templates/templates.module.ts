import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditModule } from '../audit/audit.module';
import { SmsTemplate } from './sms-template.entity';
import { TemplatesController } from './templates.controller';
import { TemplatesService } from './templates.service';

@Module({
  imports: [TypeOrmModule.forFeature([SmsTemplate]), AuditModule],
  controllers: [TemplatesController],
  providers: [TemplatesService],
  exports: [TypeOrmModule],
})
export class TemplatesModule {}
