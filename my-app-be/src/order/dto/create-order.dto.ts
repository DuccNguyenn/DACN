import { Type } from 'class-transformer';
import {
  IsArray,
  IsMongoId,
  IsNumber,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreatOrderItemDto {
  @IsMongoId()
  product: string;

  @IsNumber()
  @Min(0)
  quantity: number;
}

export class CreateOrderDto {
  @IsMongoId()
  user: string;

  @IsMongoId()
  method: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatOrderItemDto)
  items: CreatOrderItemDto[];
}
