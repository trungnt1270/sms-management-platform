import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class CreateTemplateDto {
  @ApiProperty()
  @IsString()
  @Length(2, 160)
  name!: string;

  @ApiProperty({ example: 'Hello {{customer_name}}, your order {{order_id}} is completed.' })
  @IsString()
  @Length(1, 1000)
  content!: string;
}
