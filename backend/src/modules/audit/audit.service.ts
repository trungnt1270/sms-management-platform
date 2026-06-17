import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { AuditLog } from './audit-log.entity';

export type AuditInput = {
  user?: AuthenticatedUser | null;
  action: string;
  entityType?: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
};

@Injectable()
export class AuditService {
  constructor(@InjectRepository(AuditLog) private readonly auditLogs: Repository<AuditLog>) {}

  async record(input: AuditInput) {
    await this.auditLogs.save(
      this.auditLogs.create({
        tenantId: input.user?.tenantId ?? null,
        userId: input.user?.id ?? null,
        action: input.action,
        entityType: input.entityType ?? null,
        entityId: input.entityId ?? null,
        metadata: input.metadata ?? {},
      }),
    );
  }
}
