import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationService } from './notification.service';
import { NotificationController } from './notification.controller';
import { Notification } from './notification.entity';
import { User } from '../user/user.entity';
import { ReportModule } from '../report/report.module';

@Module({
  imports: [TypeOrmModule.forFeature([Notification, User]), forwardRef(() => ReportModule)],
  providers: [NotificationService],
  controllers: [NotificationController],
  exports: [NotificationService],
})
export class NotificationModule {}
