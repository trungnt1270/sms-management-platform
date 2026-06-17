import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length, Matches } from 'class-validator';

export class CreateTenantDto {
  @ApiProperty()
  @IsString()
  @Length(2, 255)
  name!: string;

  @ApiProperty()
  @IsString()
  @Length(2, 80)
  @Matches(/^[a-z0-9_-]+$/)
  code!: string;
}
