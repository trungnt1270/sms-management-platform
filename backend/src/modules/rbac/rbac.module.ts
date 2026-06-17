import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Permission } from './permission.entity';
import { RbacController } from './rbac.controller';
import { RbacService } from './rbac.service';
import { Role } from './role.entity';
import { User } from '../users/user.entity';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [TypeOrmModule.forFeature([Role, Permission, User]), AuditModule],
  controllers: [RbacController],
  providers: [RbacService],
  exports: [TypeOrmModule],
})
export class RbacModule {}
