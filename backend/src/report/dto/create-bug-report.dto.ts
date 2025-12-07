import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateBugReportDto {
  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsOptional()
  bug_type?: 'UI_ISSUE' | 'FUNCTIONALITY_ISSUE' | 'PERFORMANCE_ISSUE' | 'OTHER';
}
