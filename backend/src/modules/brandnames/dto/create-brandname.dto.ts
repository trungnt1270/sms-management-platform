import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length, Matches } from 'class-validator';

export class CreateBrandnameDto {
  @ApiProperty()
  @IsString()
  @Length(2, 80)
  @Matches(/^[a-zA-Z0-9 _.-]+$/)
  name!: string;
}
