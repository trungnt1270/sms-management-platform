import { ApiProperty } from '@nestjs/swagger';
import { IsObject } from 'class-validator';

export class PreviewTemplateDto {
  @ApiProperty({ example: { customer_name: 'Jane', order_id: 'A001' } })
  @IsObject()
  variables!: Record<string, string>;
}
