import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, Length } from 'class-validator';

export class UpdateTenantDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(2, 255)
  name?: string;

  @ApiPropertyOptional({ enum: ['active', 'suspended', 'disabled'] })
  @IsOptional()
  @IsIn(['active', 'suspended', 'disabled'])
  status?: string;
}
