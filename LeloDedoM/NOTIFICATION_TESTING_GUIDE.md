# Quick Testing Guide - Notification System

## Prerequisites
- Backend running on `http://localhost:3000`
- Frontend running on `http://localhost:5173`
- Database configured and migrated
- Two user accounts: one as Lender, one as Borrower

---

## Test Scenario 1: Create Borrow Request

### Steps:
1. **Login as Borrower**
   - Navigate to `/tools`
   - Find a tool listed by another user (Lender)

2. **Create Borrow Request**
   - Click on tool details
   - Click "Request to Borrow"
   - Select dates and submit

3. **Expected Results:**
   - Request created successfully
   - Page redirects to My Requests or Messages

4. **Verify Lender Received Notification:**
   - Logout (or use private window)
   - Login as Lender
   - Check Navbar bell icon
   - **Should see "1" badge** with new notification
   - Click bell → Panel opens
   - **Should see notification:** "Jane has requested to borrow [Tool Name]..."
   - **Should automatically mark as read** when panel opened

---

## Test Scenario 2: Approve Request

### Steps:
1. **Login as Lender**
   - Navigate to `/messages` or borrow requests view
   - Find the pending request from Borrower

2. **Approve Request**
   - Click "Approve" button
   - Confirm action

3. **Expected Results:**
   - Request status changes to APPROVED
   - Item becomes UNAVAILABLE

4. **Verify Borrower Received Notification:**
   - Logout/Switch to Borrower account
   - **Bell icon should show "1" badge**
   - Notification should read: "Your request to borrow [Tool] has been approved by [Lender Name]!"

---

## Test Scenario 3: Decline Request

### Steps:
1. **Create another borrow request** (repeat Scenario 1)

2. **Login as Lender**
   - Find the new pending request
   - Click "Decline" button

3. **Verify Borrower Received Notification:**
   - Switch to Borrower account
   - Check bell icon
   - **Should show notification:** "Your request has been declined by [Lender Name]."

---

## Test Scenario 4: Mark as Read

### Steps:
1. **Login with unread notifications**

2. **In Notifications Page (`/notifications`):**
   - Hover over a notification
   - Click checkmark button
   - **Notification should have "read" styling applied**

3. **Mark All as Read:**
   - Click "Mark All Read" button at top
   - **All unread notifications should become read**
   - Unread count should be "0"

---

## Test Scenario 5: Delete Notification

### Steps:
1. **In Notifications Page (`/notifications`):**
   - Hover over any notification
   - Click trash/delete button
   - **Notification should disappear from list**

---

## Test Scenario 6: Filtering

### Steps:
1. **In Notifications Page (`/notifications`):**
   - Change filter dropdown to different types
   - Select "Borrow Requests"
   - **Should only show `borrow_request` type notifications**
   - Select "Accepted"
   - **Should only show `borrow_accepted` notifications**
   - Select "All"
   - **Should show all notifications**

---

## Test Scenario 7: Dashboard Recent Activity

### Steps:
1. **Navigate to Dashboard (`/dashboard`)**

2. **View Recent Activity Section:**
   - **Should show last 3 notifications** (not hardcoded data)
   - Each should have:
     - Emoji icon matching type
     - Notification title
     - Notification message
     - "Time ago" format (e.g., "2 minutes ago")
   - Click "View All Activity" → Goes to `/notifications`

---

## Test Scenario 8: Duplicate Prevention

### Steps:
1. **Verify no duplicates are created:**
   - Create a borrow request
   - Check Lender's notifications
   - Refresh page multiple times
   - **Should still only see 1 notification** (not multiple copies)

2. **Refresh Behavior:**
   - Check unread count updates correctly
   - Count should match actual unread notifications
   - No phantom duplicates

---

## Test Scenario 9: Auto-Refetch

### Steps:
1. **Open Navbar notification panel**
   - Note current unread count

2. **Have Borrower create new request** (in another browser/window)

3. **Wait 30 seconds** in notification panel

4. **Expected:**
   - New notification automatically appears
   - Unread count increases
   - No manual refresh required

---

## Test Scenario 10: Mobile Responsiveness

### Steps:
1. **Resize browser to mobile size** (320px width)

2. **Check Navbar:**
   - Bell icon visible
   - Badge still shows count
   - Notification panel adapts to screen

3. **Check Notifications Page:**
   - Layout responsive
   - Buttons accessible
   - No overflow or layout breaks

---

## API Testing with cURL/Postman

### Get All Notifications
```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:3000/api/notification
```

### Get Unread Count
```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:3000/api/notification/unread/count
```

### Mark Notification as Read
```bash
curl -X PATCH \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:3000/api/notification/1/read
```

### Mark All as Read
```bash
curl -X PATCH \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:3000/api/notification/mark-all/read
```

### Delete Notification
```bash
curl -X DELETE \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:3000/api/notification/1
```

---

## Browser DevTools Checks

### Network Tab
- [ ] Notification requests use PATCH/GET/DELETE
- [ ] All requests include Authorization header
- [ ] 200/201 status codes for successful operations
- [ ] No 401 Unauthorized errors

### Console Tab
- [ ] No JavaScript errors
- [ ] No 404 errors for components
- [ ] Request/response logging shows correct data

### Application Tab
- [ ] JWT token stored in localStorage
- [ ] React Query cache visible in state
- [ ] No excessive re-renders

---

## Performance Checks

### Load Testing
1. Create 20+ notifications
2. Check Notifications page loads smoothly
3. Filtering still responsive
4. No lag when marking as read/deleting

### Memory Usage
- Browser memory doesn't spike excessively
- React Query cache cleaned up properly
- No memory leaks

---

## Error Scenarios

### Test 401 Unauthorized
1. Clear JWT token from localStorage
2. Try to access `/notifications`
3. Should redirect to login

### Test 404 Not Found
1. Try to mark non-existent notification
2. Should show error gracefully

### Test Network Error
1. Disconnect internet
2. Try to fetch notifications
3. Should show loading error state
4. Reconnect → Should retry and load

---

## Success Criteria ✅

All tests pass when:
- [x] Lender receives notification on new borrow request
- [x] Borrower receives notification when request approved
- [x] Borrower receives notification when request declined
- [x] Unread count badge displays correctly
- [x] Notification panel auto-marks as read when opened
- [x] Individual mark as read works
- [x] Mark all as read works
- [x] Delete works correctly
- [x] Filtering by type works
- [x] Dashboard shows real recent activity
- [x] No duplicate notifications
- [x] Auto-refetch updates count every 30 seconds
- [x] Mobile responsive
- [x] No JavaScript errors
- [x] Timestamps formatted correctly
- [x] Emojis match notification types

---

## Debugging Tips

### Check if notification was created:
```bash
# In psql or DB viewer, check notifications table
SELECT * FROM notifications 
ORDER BY created_at DESC 
LIMIT 5;
```

### Check notification data structure:
- Verify `read` boolean is set correctly
- Verify `user_id` matches logged-in user
- Verify `borrow_request_id` is populated for borrow notifications

### Test Hook manually:
- Add console.log in useNotifications hook
- Check what data is being returned
- Monitor query keys and cache

### Verify API Routes:
- Test each route with Postman
- Verify JWT guard is working
- Check response format matches expected

---

Generated: December 5, 2025
