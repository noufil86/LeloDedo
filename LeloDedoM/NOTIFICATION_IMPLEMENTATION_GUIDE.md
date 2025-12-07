# Frontend-Backend Notification Integration - Implementation Guide

## 🎯 Overview
This guide covers the complete integration of a real-time notification system for the LeloDedo tool rental platform. The system automatically notifies the lender when a borrow request is created, and notifies the borrower when the request is approved/declined.

---

## ✅ COMPLETED STEPS

### BACKEND IMPLEMENTATION

#### 1. **Create Notification Entity** (`src/notification/notification.entity.ts`)
- Fields: `notification_id`, `user_id`, `sender_id`, `borrow_request_id`
- Type enum: `borrow_request`, `borrow_accepted`, `borrow_declined`, `borrow_returned`, `borrow_completed`, `item_returned`, `rating_received`, `message_received`, `admin_alert`
- Timestamps: `created_at`, `updated_at`
- Status: `read` (boolean)
- Relations: Many-to-one with User for both recipient and sender

#### 2. **Create Notification DTOs** (`src/notification/dto/create-notification.dto.ts`)
- `CreateNotificationDto`: For creating new notifications
- `UpdateNotificationDto`: For updating notification status
- `MarkAllAsReadDto`: For marking all as read

#### 3. **Create Notification Service** (`src/notification/notification.service.ts`)
**Key Features:**
- `create()`: Creates notifications with duplicate prevention
  - Checks for existing unread notifications with same type, sender, and borrow_request_id
  - Returns existing instead of creating duplicate
- `getForUser()`: Fetches all notifications for a user, ordered by newest first
- `getUnreadCount()`: Gets count of unread notifications
- `markAsRead()`: Marks single notification as read with ownership validation
- `markAllAsRead()`: Marks all user notifications as read
- `delete()`: Deletes notification with ownership validation
- `getForUserWithFilter()`: Advanced filtering with pagination

#### 4. **Create Notification Controller** (`src/notification/notification.controller.ts`)
**Routes:**
- `GET /notification` - Get all notifications with optional filtering
- `GET /notification/unread/count` - Get unread count
- `PATCH /notification/:id/read` - Mark as read
- `PATCH /notification/mark-all/read` - Mark all as read
- `DELETE /notification/:id` - Delete notification
- All routes protected with JWT guard

#### 5. **Create Notification Module** (`src/notification/notification.module.ts`)
- Registers TypeORM entities: Notification, User
- Exports NotificationService for use in other modules

#### 6. **Register NotificationModule** (Updated `src/app.module.ts`)
- Added NotificationModule to imports
- Makes notification system available application-wide

#### 7. **Update BorrowRequest Module** (Updated `src/borrow-request/borrow-request.module.ts`)
- Added NotificationModule to imports
- Enables BorrowRequestService to use NotificationService

#### 8. **Integrate Notifications in BorrowRequest Service** (Updated `src/borrow-request/borrow-request.service.ts`)
**Notification Logic:**

**On Create (Borrower creates request):**
```typescript
// Lender receives notification
await this.notificationService.create({
  user_id: item.owner.user_id,
  sender_id: borrower_id,
  borrow_request_id: savedRequest.request_id,
  type: 'borrow_request',
  title: 'New Borrow Request',
  message: `${borrower.name} has requested to borrow "${item.title}"...`
});
```

**On Approve (Lender approves):**
```typescript
// Borrower receives notification
await this.notificationService.create({
  user_id: req.borrower.user_id,
  sender_id: lender_id,
  borrow_request_id: savedRequest.request_id,
  type: 'borrow_accepted',
  title: 'Request Approved',
  message: `Your request to borrow "${req.item.title}" has been approved...`
});
```

**On Decline (Lender declines):**
```typescript
// Borrower receives notification
await this.notificationService.create({
  user_id: req.borrower.user_id,
  sender_id: lender_id,
  borrow_request_id: savedRequest.request_id,
  type: 'borrow_declined',
  title: 'Request Declined',
  message: `Your request to borrow "${req.item.title}" has been declined...`
});
```

---

### FRONTEND IMPLEMENTATION

#### 1. **Update Notification Type** (Updated `src/types/index.ts`)
- Extended Notification interface to support both backend and legacy formats
- Fields: `notification_id`, `user_id`, `sender_id`, `borrow_request_id`, `created_at`
- Type union updated to include: `borrow_request`, `borrow_accepted`, `borrow_declined`, `borrow_returned`, `borrow_completed`, `item_returned`, `rating_received`, `message_received`, `admin_alert`

#### 2. **Add Notification API Endpoints** (Updated `src/lib/api.ts`)
```typescript
notification = {
  getNotifications: (type?, limit, offset) => GET /notification
  getUnreadCount: () => GET /notification/unread/count
  markAsRead: (id) => PATCH /notification/:id/read
  markAllAsRead: () => PATCH /notification/mark-all/read
  deleteNotification: (id) => DELETE /notification/:id
}
```

#### 3. **Create useNotifications Hook** (`src/hooks/useNotifications.ts`)
**Features:**
- Uses React Query for caching and state management
- Queries:
  - Notifications: Auto-refetch every 30 seconds, stale after 10 seconds
  - Unread count: Auto-refetch every 15 seconds, stale after 5 seconds
- Mutations:
  - `markAsRead`: Invalidates queries on success
  - `markAllAsRead`: Invalidates queries on success
  - `deleteNotification`: Invalidates queries on success
- Provides:
  - `notifications`: All notifications
  - `unreadNotifications`: Unread only
  - `unreadCount`: Count of unread
  - `markAsRead()`: Handler function
  - `markAllAsRead()`: Handler function
  - `deleteNotification()`: Handler function
  - Loading and error states

#### 4. **Update Navbar Component** (Updated `src/components/Navbar.tsx`)
**Features:**
- Integrated useNotifications hook
- Bell icon with dynamic unread count badge
- Notification panel shows last 10 unread notifications
- Auto-mark as read when opening panel
- Shows notification title, message, timestamp
- Link to full notifications page
- Loading state during fetch

#### 5. **Update Notifications Page** (Updated `src/pages/Notifications.tsx`)
**Features:**
- Fetches all notifications via hook
- Filter by notification type:
  - Borrow Requests
  - Accepted/Declined notifications
  - Messages
  - Returns
  - Ratings
  - Admin alerts
- Mark individual notification as read
- Delete notification
- Mark all as read (batch operation)
- Shows unread badge on each notification
- Loading and empty states
- Time ago formatting for timestamps
- Emoji icons for each notification type

#### 6. **Update Dashboard Component** (Updated `src/pages/Dashboard.tsx`)
**Features:**
- Removed hardcoded recentActivity array
- Now shows real recent activity from notifications
- Displays last 3 notifications
- Shows notification emoji, title, message, and time ago
- Link to full notifications page in Recent Activity section
- Graceful empty state

---

## 🔄 WORKFLOW EXAMPLE

### Scenario: Borrower creates request for Power Drill

1. **Borrower creates borrow request**
   - POST `/api/borrow-request` with item details
   - BorrowRequest status = PENDING
   - **System creates notification:**
     - Recipient: Lender (item owner)
     - Type: `borrow_request`
     - Message: "Jane has requested to borrow Power Drill..."
     - Status: unread = true

2. **Lender sees notification**
   - Bell icon shows "1" badge
   - Navbar notification panel shows the new request
   - Notification automatically marked as read when panel opens

3. **Lender approves request**
   - PATCH `/api/borrow-request/:id/approve`
   - BorrowRequest status = APPROVED
   - Item marked as UNAVAILABLE
   - **System creates notification:**
     - Recipient: Borrower
     - Type: `borrow_accepted`
     - Message: "Your request has been approved by John..."
     - Status: unread = true

4. **Borrower receives notification**
   - Bell icon updates to show "1" unread
   - Notification appears in navbar panel
   - Full details visible on Notifications page

---

## 🛡️ DUPLICATE PREVENTION

The `NotificationService.create()` method prevents duplicate notifications:

```typescript
// Checks for existing unread notification with:
// - Same user_id (recipient)
// - Same type
// - Same sender_id
// - Same borrow_request_id
// If found, returns existing instead of creating duplicate
```

This prevents multiple identical notifications from being created if the API is called multiple times.

---

## 🔒 Security Features

1. **JWT Authentication**: All notification endpoints require valid JWT token
2. **Ownership Validation**: Users can only mark as read/delete their own notifications
3. **User Existence Check**: Recipient must exist in database
4. **Borrower Validation**: Can only create notifications for valid borrower-lender pairs

---

## 📊 DATABASE SCHEMA

```sql
CREATE TABLE notifications (
  notification_id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  sender_id INT,
  borrow_request_id INT,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id),
  FOREIGN KEY (sender_id) REFERENCES users(user_id)
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
```

---

## 🚀 API REFERENCE

### Get All Notifications
```
GET /api/notification
Query Params:
  - type?: string (filter by type)
  - limit?: number = 50
  - offset?: number = 0
Returns: Notification[]
```

### Get Unread Count
```
GET /api/notification/unread/count
Returns: { unreadCount: number }
```

### Mark as Read
```
PATCH /api/notification/:id/read
Returns: Notification
```

### Mark All as Read
```
PATCH /api/notification/mark-all/read
Returns: { updated: number }
```

### Delete Notification
```
DELETE /api/notification/:id
Returns: { message: "Notification deleted successfully" }
```

---

## 🎨 NOTIFICATION TYPES

| Type | When | Recipient | Emoji |
|------|------|-----------|-------|
| `borrow_request` | Borrower creates request | Lender | 📦 |
| `borrow_accepted` | Lender approves request | Borrower | ✅ |
| `borrow_declined` | Lender declines request | Borrower | ❌ |
| `borrow_returned` | Borrower requests return | Lender | 🔄 |
| `borrow_completed` | Lender confirms return | Borrower | 🔄 |
| `item_returned` | Item successfully returned | Both | 🔄 |
| `rating_received` | User receives review | Rated user | ⭐ |
| `message_received` | New message in chat | Recipient | 💬 |
| `admin_alert` | System/admin notification | Target users | 🛡️ |

---

## 🧪 TESTING CHECKLIST

- [ ] Create borrow request → Lender receives notification
- [ ] Notification count badge appears in navbar
- [ ] Open notification panel → Badge clears (auto-marked as read)
- [ ] Approve borrow request → Borrower receives notification
- [ ] Decline borrow request → Borrower receives notification
- [ ] View Notifications page → All notifications display correctly
- [ ] Filter by type → Correct notifications shown
- [ ] Mark as read → Individual notification updates
- [ ] Mark all as read → All unread notifications become read
- [ ] Delete notification → Notification removed from list
- [ ] Navigate to full page → Recent activity shows notifications
- [ ] Refetch test → Unread count updates every 30 seconds
- [ ] No duplicates → Same request doesn't create multiple notifications

---

## 🔧 CONFIGURATION

### Auto-refetch Intervals (adjustable in `src/hooks/useNotifications.ts`)
- **Notifications**: 30 seconds
- **Unread count**: 15 seconds
- **Stale time**: 10s for notifications, 5s for count

### Pagination (optional usage)
- Default limit: 50 notifications
- Supports offset for pagination

---

## 📝 NOTES

- All timestamps use user's local timezone via `toLocaleString()`
- "Time ago" format: "2 minutes ago", "1 hour ago", "3 days ago"
- Notification text is truncated to 2 lines in navbar, full text on full page
- Unread count capped at "99+" for display purposes
- All mutations automatically invalidate cache for real-time updates

---

## 🚨 TROUBLESHOOTING

**Notifications not appearing?**
- Check JWT token validity
- Verify user exists in database
- Check browser console for API errors
- Ensure backend is running and accessible

**Duplicates still showing?**
- Check unread status - duplicates only prevented for unread
- Refresh page to see latest state
- Check browser cache

**Count not updating?**
- Check network tab for API calls
- Verify refetch interval is working
- Clear browser cache and localStorage

---

## 🎓 NEXT STEPS

1. **Test the implementation** following the checklist above
2. **Add email notifications** (optional) using a service like SendGrid
3. **Add WebSocket support** (optional) for real-time push notifications
4. **Implement notification preferences** allowing users to customize which types they receive
5. **Add notification history/archive** feature
6. **Implement notification sounds** (optional)

---

Generated: December 5, 2025
