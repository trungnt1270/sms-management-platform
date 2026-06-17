import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { IdParamDto } from '../../common/dto/id-param.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CampaignsService } from './campaigns.service';
import { AddRecipientsDto } from './dto/add-recipients.dto';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';

@ApiTags('campaigns')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('campaigns')
export class CampaignsController {
  constructor(private readonly campaigns: CampaignsService) {}

  @Get()
  @RequirePermissions('campaigns.view')
  async list(@CurrentUser() user: AuthenticatedUser, @Query() query: PaginationQueryDto) {
    const result = await this.campaigns.list(user, query);
    return { data: result.rows, meta: result.meta, error: null };
  }

  @Post()
  @RequirePermissions('campaigns.manage')
  async create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateCampaignDto) {
    return { data: await this.campaigns.create(user, dto), meta: {}, error: null };
  }

  @Get(':id')
  @RequirePermissions('campaigns.view')
  async get(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.campaigns.get(user, params.id), meta: {}, error: null };
  }

  @Patch(':id')
  @RequirePermissions('campaigns.manage')
  async update(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto, @Body() dto: UpdateCampaignDto) {
    return { data: await this.campaigns.update(user, params.id, dto), meta: {}, error: null };
  }

  @Post(':id/upload-recipients')
  @RequirePermissions('campaigns.manage')
  async addRecipients(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto, @Body() dto: AddRecipientsDto) {
    return { data: await this.campaigns.addRecipients(user, params.id, dto), meta: {}, error: null };
  }

  @Post(':id/schedule')
  @RequirePermissions('campaigns.manage')
  async schedule(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.campaigns.schedule(user, params.id), meta: {}, error: null };
  }

  @Post(':id/cancel')
  @RequirePermissions('campaigns.manage')
  async cancel(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.campaigns.cancel(user, params.id), meta: {}, error: null };
  }

  @Get(':id/statistics')
  @RequirePermissions('campaigns.view')
  async statistics(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.campaigns.statistics(user, params.id), meta: {}, error: null };
  }
}
