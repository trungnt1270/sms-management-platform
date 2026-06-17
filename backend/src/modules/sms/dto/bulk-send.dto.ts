import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsDateString, IsOptional, IsString, IsUUID, Length, Matches } from 'class-validator';

export class BulkRecipientDto {
  @ApiProperty()
  @Matches(/^\+?[1-9]\d{7,19}$/)
  receiverNumber!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(1, 1000)
  content?: string;
}

export class BulkSendDto {
  @ApiProperty()
  @IsUUID()
  brandnameId!: string;

  @ApiProperty({ type: [BulkRecipientDto] })
  @IsArray()
  @ArrayMaxSize(1000)
  recipients!: BulkRecipientDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(1, 1000)
  content?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  scheduleTime?: string;
}
