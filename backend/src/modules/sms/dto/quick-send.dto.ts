import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, IsUUID, Length, Matches } from 'class-validator';

export class QuickSendDto {
  @ApiProperty()
  @IsUUID()
  brandnameId!: string;

  @ApiProperty({ example: '+84901234567' })
  @Matches(/^\+?[1-9]\d{7,19}$/)
  receiverNumber!: string;

  @ApiProperty({ example: 'Hello customer' })
  @IsString()
  @Length(1, 1000)
  content!: string;

  @ApiPropertyOptional({ example: '2026-07-01T08:00:00Z' })
  @IsOptional()
  @IsDateString()
  scheduleTime?: string;
}
