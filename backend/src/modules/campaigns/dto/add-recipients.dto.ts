import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsObject, IsOptional, IsUUID, Matches } from 'class-validator';

export class CampaignRecipientInputDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  customerId?: string;

  @ApiProperty()
  @Matches(/^\+?[1-9]\d{7,19}$/)
  phoneNumber!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  variables?: Record<string, string>;
}

export class AddRecipientsDto {
  @ApiProperty({ type: [CampaignRecipientInputDto] })
  @IsArray()
  @ArrayMaxSize(5000)
  recipients!: CampaignRecipientInputDto[];
}
