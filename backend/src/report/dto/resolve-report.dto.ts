import { IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';

export class ResolveReportDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(365)
  ban_duration_days?: number;

  @IsOptional()
  @IsString()
  admin_notes?: string;
}
