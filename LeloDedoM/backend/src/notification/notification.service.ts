import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './notification.entity';
import { User } from '../user/user.entity';
import { CreateNotificationDto, UpdateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private notificationRepo: Repository<Notification>,

    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  /**
   * Create a notification with duplicate prevention
   * Checks for existing unread notifications with same type, sender, and borrow_request_id
   */
  async create(dto: CreateNotificationDto): Promise<Notification> {
    // Validate recipient exists
    const user = await this.userRepo.findOne({
      where: { user_id: dto.user_id },
    });
    if (!user) throw new NotFoundException('User not found');

    // Check for duplicate unread notifications
    if (dto.borrow_request_id) {
      const existing = await this.notificationRepo.findOne({
        where: {
          user_id: dto.user_id,
          type: dto.type,
          sender_id: dto.sender_id,
          borrow_request_id: dto.borrow_request_id,
          read: false,
        },
      });

      if (existing) {
        // Return existing notification instead of creating duplicate
        return existing;
      }
    }

    const notification = this.notificationRepo.create(dto);
    return this.notificationRepo.save(notification);
  }

  /**
   * Get all notifications for a user, ordered by newest first
   */
  async getForUser(userId: number): Promise<Notification[]> {
    const user = await this.userRepo.findOne({
      where: { user_id: userId },
    });
    if (!user) throw new NotFoundException('User not found');

    return this.notificationRepo.find({
      where: { user_id: userId },
      relations: ['sender', 'user'],
      order: { created_at: 'DESC' },
    });
  }

  /**
   * Get count of unread notifications for a user
   */
  async getUnreadCount(userId: number): Promise<number> {
    return this.notificationRepo.count({
      where: { user_id: userId, read: false },
    });
  }

  /**
   * Mark a single notification as read
   */
  async markAsRead(notificationId: number, userId: number): Promise<Notification> {
    const notification = await this.notificationRepo.findOne({
      where: { notification_id: notificationId },
    });

    if (!notification) throw new NotFoundException('Notification not found');
    if (notification.user_id !== userId)
      throw new ForbiddenException('Cannot update another user\'s notification');

    notification.read = true;
    return this.notificationRepo.save(notification);
  }

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(userId: number): Promise<{ updated: number }> {
    const result = await this.notificationRepo.update(
      { user_id: userId },
      { read: true }
    );
    return { updated: result.affected || 0 };
  }

  /**
   * Delete a notification
   */
  async delete(notificationId: number, userId: number): Promise<void> {
    const notification = await this.notificationRepo.findOne({
      where: { notification_id: notificationId },
    });

    if (!notification) throw new NotFoundException('Notification not found');
    if (notification.user_id !== userId)
      throw new ForbiddenException('Cannot delete another user\'s notification');

    await this.notificationRepo.remove(notification);
  }

  /**
   * Get notifications for a user with pagination and filtering
   */
  async getForUserWithFilter(
    userId: number,
    type?: string,
    limit: number = 50,
    offset: number = 0,
  ): Promise<{ data: Notification[]; total: number }> {
    const query = this.notificationRepo
      .createQueryBuilder('notification')
      .where('notification.user_id = :userId', { userId })
      .orderBy('notification.created_at', 'DESC');

    if (type) {
      query.andWhere('notification.type = :type', { type });
    }

    const total = await query.getCount();
    const data = await query.skip(offset).take(limit).getMany();

    return { data, total };
  }

  /**
   * Create a notification for multiple users
   */
  async createForMultipleUsers(
    userIds: number[],
    dto: Omit<CreateNotificationDto, 'user_id'>,
  ): Promise<Notification[]> {
    const notifications: Notification[] = [];

    for (const userId of userIds) {
      try {
        const notification = await this.create({
          ...dto,
          user_id: userId,
        });
        notifications.push(notification);
      } catch (error) {
        console.error(`Failed to create notification for user ${userId}:`, error);
      }
    }

    return notifications;
  }
}
