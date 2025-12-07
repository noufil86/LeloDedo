import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../user/user.entity';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn()
  notification_id: number;

  @Column()
  user_id: number;

  @ManyToOne(() => User)
  user: User;

  @Column({ nullable: true })
  sender_id: number;

  @ManyToOne(() => User, { nullable: true })
  sender: User;

  @Column({ nullable: true })
  borrow_request_id: number;

  @Column({
    type: 'enum',
    enum: [
      'borrow_request',
      'borrow_accepted',
      'borrow_declined',
      'borrow_returned',
      'borrow_completed',
      'item_returned',
      'rating_received',
      'message_received',
      'admin_alert',
    ],
  })
  type: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  message: string;

  @Column({ default: false })
  read: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
