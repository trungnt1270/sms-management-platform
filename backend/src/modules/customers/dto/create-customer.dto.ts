import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, Length, Matches } from 'class-validator';

export class CreateCustomerDto {
  @ApiProperty()
  @IsString()
  @Length(2, 255)
  fullName!: string;

  @ApiProperty()
  @Matches(/^\+?[1-9]\d{7,19}$/)
  phoneNumber!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  company?: string;
}
