import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class CreateTagDto {
  @ApiProperty()
  @IsString()
  @Length(2, 120)
  name!: string;
}
