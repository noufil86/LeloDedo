import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  Req,
  Query,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { NotificationService } from './notification.service';
import { CreateNotificationDto, UpdateNotificationDto } from './dto/create-notification.dto';

@Controller('notification')
@UseGuards(AuthGuard('jwt'))
export class NotificationController {
  constructor(private notificationService: NotificationService) {}

  /**
   * Get all notifications for the logged-in user
   */
  @Get()
  async getNotifications(
    @Req() req,
    @Query('type') type?: string,
    @Query('limit') limit: number = 50,
    @Query('offset') offset: number = 0,
  ) {
    if (type) {
      return this.notificationService.getForUserWithFilter(
        req.user.user_id,
        type,
        limit,
        offset,
      );
    }
    return this.notificationService.getForUser(req.user.user_id);
  }

  /**
   * Get unread notification count for the logged-in user
   */
  @Get('unread/count')
  async getUnreadCount(@Req() req) {
    const count = await this.notificationService.getUnreadCount(req.user.user_id);
    return { unreadCount: count };
  }

  /**
   * Mark all notifications as read for the logged-in user
   * MUST come before @Patch(':id/read') to match correctly
   */
  @Patch('mark-all/read')
  async markAllAsRead(@Req() req) {
    return this.notificationService.markAllAsRead(req.user.user_id);
  }

  /**
   * Mark a specific notification as read
   */
  @Patch(':id/read')
  async markAsRead(@Param('id') id: number, @Req() req) {
    return this.notificationService.markAsRead(id, req.user.user_id);
  }

  /**
   * Delete a notification
   */
  @Delete(':id')
  async deleteNotification(@Param('id') id: number, @Req() req) {
    await this.notificationService.delete(id, req.user.user_id);
    return { message: 'Notification deleted successfully' };
  }
}
