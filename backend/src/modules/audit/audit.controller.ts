import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { pageMeta, toPagination } from '../../common/utils/pagination';
import { AuditLog } from './audit-log.entity';

@ApiTags('audit')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('audit')
export class AuditController {
  constructor(@InjectRepository(AuditLog) private readonly auditLogs: Repository<AuditLog>) {}

  @Get('user-activity')
  @RequirePermissions('audit.view')
  async userActivity(@CurrentUser() user: AuthenticatedUser, @Query() query: PaginationQueryDto) {
    const { page, limit, skip } = toPagination(query);
    const where = user.isSuperAdmin ? {} : { tenantId: user.tenantId ?? '' };
    const [rows, total] = await this.auditLogs.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });
    return { data: rows, meta: pageMeta(total, page, limit), error: null };
  }
}
