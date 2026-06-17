import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { IdParamDto } from '../../common/dto/id-param.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { BulkSendDto } from './dto/bulk-send.dto';
import { DeliveryWebhookDto } from './dto/delivery-webhook.dto';
import { QuickSendDto } from './dto/quick-send.dto';
import { SmsService } from './sms.service';

@ApiTags('sms')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('sms')
export class SmsController {
  constructor(private readonly sms: SmsService) {}

  @Post('quick-send')
  @RequirePermissions('sms.send')
  async quickSend(@CurrentUser() user: AuthenticatedUser, @Body() dto: QuickSendDto) {
    return { data: await this.sms.quickSend(user, dto), meta: {}, error: null };
  }

  @Post('bulk-send')
  @RequirePermissions('sms.send')
  async bulkSend(@CurrentUser() user: AuthenticatedUser, @Body() dto: BulkSendDto) {
    return { data: await this.sms.bulkSend(user, dto), meta: {}, error: null };
  }

  @Get('messages')
  @RequirePermissions('sms.view')
  async list(@CurrentUser() user: AuthenticatedUser) {
    return { data: await this.sms.list(user), meta: {}, error: null };
  }

  @Get('messages/:id')
  @RequirePermissions('sms.view')
  async get(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.sms.get(user, params.id), meta: {}, error: null };
  }

  @Post('messages/:id/cancel')
  @RequirePermissions('sms.send')
  async cancel(@CurrentUser() user: AuthenticatedUser, @Param() params: IdParamDto) {
    return { data: await this.sms.cancel(user, params.id), meta: {}, error: null };
  }

  @Post('provider-webhooks/delivery')
  async deliveryWebhook(@Body() dto: DeliveryWebhookDto) {
    return { data: await this.sms.applyDeliveryWebhook(dto), meta: {}, error: null };
  }
}
