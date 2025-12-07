import { IsString, IsOptional, IsNumber, IsPositive } from 'class-validator';

export class UpdateItemDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  image_url?: string;

  @IsNumber()
  @IsOptional()
  category_id?: number;

  @IsString()
  @IsOptional()
  availability_status?: string;

  @IsNumber()
  @IsPositive()
  @IsOptional()
  price_per_day?: number;

  @IsString()
  @IsOptional()
  condition?: string;
}
