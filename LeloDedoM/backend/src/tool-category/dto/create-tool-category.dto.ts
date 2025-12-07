import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateToolCategoryDto {
  @IsString()
  @IsNotEmpty()
  category_name: string;

  @IsString()
  @IsOptional()
  description?: string;
}
