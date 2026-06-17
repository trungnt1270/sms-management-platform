import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { ReportsService } from './reports.service';

@ApiTags('reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller()
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('dashboard')
  @RequirePermissions('reports.view')
  async dashboard(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.reports.dashboard(user), meta: {}, error: null };
  }

  @Get('reports/sms-traffic')
  @RequirePermissions('reports.view')
  async smsTraffic(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.reports.smsTraffic(user), meta: {}, error: null };
  }

  @Get('reports/campaigns')
  @RequirePermissions('reports.view')
  async campaigns(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.reports.campaignReport(user), meta: {}, error: null };
  }

  @Get('reports/customer-usage')
  @RequirePermissions('reports.view')
  async customerUsage(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.reports.customerUsage(user), meta: {}, error: null };
  }

  @Get('reports/revenue')
  @RequirePermissions('reports.view')
  async revenue(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.reports.revenue(user), meta: {}, error: null };
  }

  @Get('reports/delivery')
  @RequirePermissions('reports.view')
  async delivery(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.reports.delivery(user), meta: {}, error: null };
  }

  @Get('reports/:type/export')
  @RequirePermissions('reports.export')
  async export(@CurrentUser() user: AuthenticatedUser, @Param('type') type: string) {
    return { data: await this.reports.export(user, type), meta: {}, error: null };
  }
}
