import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class CreateGroupDto {
  @ApiProperty()
  @IsString()
  @Length(2, 160)
  name!: string;
}
