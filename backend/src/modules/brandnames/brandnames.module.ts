import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditModule } from '../audit/audit.module';
import { BrandnameHistory } from './brandname-history.entity';
import { Brandname } from './brandname.entity';
import { BrandnamesController } from './brandnames.controller';
import { BrandnamesService } from './brandnames.service';

@Module({
  imports: [TypeOrmModule.forFeature([Brandname, BrandnameHistory]), AuditModule],
  controllers: [BrandnamesController],
  providers: [BrandnamesService],
  exports: [TypeOrmModule],
})
export class BrandnamesModule {}
