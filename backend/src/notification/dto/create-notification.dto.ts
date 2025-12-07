import { IsString, IsNumber, IsOptional, IsBoolean } from 'class-validator';

export class CreateNotificationDto {
  @IsNumber()
  user_id: number;

  @IsOptional()
  @IsNumber()
  sender_id?: number;

  @IsOptional()
  @IsNumber()
  borrow_request_id?: number;

  @IsString()
  type: string;

  @IsString()
  title: string;

  @IsString()
  message: string;
}

export class UpdateNotificationDto {
  @IsOptional()
  @IsBoolean()
  read?: boolean;
}

export class MarkAllAsReadDto {
  @IsBoolean()
  read: boolean;
}
