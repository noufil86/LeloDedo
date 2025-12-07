# 🚀 QUICK START GUIDE - Running the Notification System

## Prerequisites
- Node.js installed
- PostgreSQL running
- Backend dependencies installed
- Frontend dependencies installed

---

## Backend Setup

### 1. Install Dependencies (if not done)
```bash
cd backend
npm install
```

### 2. Configure Environment
Create/update `.env` file:
```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=1234
DB_NAME=lelodedo
```

### 3. Start Backend
```bash
npm run start:dev
```

**Expected Output:**
```
[Nest] 12345  - 12/05/2025, 10:00:00 AM     LOG [NestFactory] Starting Nest application...
[Nest] 12345  - 12/05/2025, 10:00:00 AM     LOG [InstanceLoader] AppModule dependencies initialized +123ms
[Nest] 12345  - 12/05/2025, 10:00:00 AM     LOG [RoutesResolver] NotificationController {/api/notification}...
[Nest] 12345  - 12/05/2025, 10:00:00 AM     LOG [NestApplication] Nest application successfully started
```

The backend will:
- ✅ Create `notifications` table automatically (TypeORM sync)
- ✅ Register all notification routes
- ✅ Be ready to accept requests on `http://localhost:3000`

---

## Frontend Setup

### 1. Install Dependencies (if not done)
```bash
cd frontend
npm install
# or if using bun
bun install
```

### 2. Configure API URL
Check `.env` or `vite.config.ts`:
```
VITE_API_URL=http://localhost:3000/api
```

### 3. Start Frontend
```bash
npm run dev
# or
bun dev
```

**Expected Output:**
```
VITE v5.0.0  ready in 456 ms

➜  Local:   http://localhost:5173/
➜  press h to show help
```

The frontend will:
- ✅ Load React components
- ✅ Connect to backend API
- ✅ Display notification system
- ✅ Be ready at `http://localhost:5173`

---

## First Run Steps

### 1. Access Application
Open browser and go to `http://localhost:5173`

### 2. Register/Login
- Create two accounts or use existing ones
- One as Lender, one as Borrower

### 3. Quick Test
```
1. Borrower → Browse Tools (/tools)
2. Find tool from Lender
3. Click "Request to Borrow"
4. Select dates and submit
5. Lender logs in
6. Bell icon shows "1" badge
7. Click bell → Panel opens
8. See notification appear
```

---

## Verify Installation

### Check Backend API
```bash
# Test if backend is running
curl -X GET http://localhost:3000/api

# Should return something like:
# {"statusCode":404,"message":"Cannot GET /api","error":"Not Found"}
```

### Check Database Connection
```bash
# Connect to PostgreSQL
psql -U postgres -d lelodedo

# Check notifications table
\dt notifications

# Should return table info
```

### Check Frontend
```bash
# Open browser DevTools (F12)
# Go to Console tab
# No red errors should appear
# Check Application tab for localStorage token
```

---

## Troubleshooting

### Port Already in Use

**Backend (3000):**
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
# Then restart
npm run start:dev
```

**Frontend (5173):**
```bash
# Kill process on port 5173
lsof -ti:5173 | xargs kill -9
# Then restart
npm run dev
```

### Database Connection Error

```bash
# Verify PostgreSQL is running
psql -U postgres

# If not running:
# Windows: net start postgresql-x64-14
# Mac: brew services start postgresql
# Linux: sudo systemctl start postgresql
```

### API Not Connecting

Check:
1. Backend console for errors
2. Network tab in DevTools
3. VITE_API_URL matches backend URL
4. JWT token in localStorage
5. No CORS issues

### Notifications Not Appearing

Check:
1. User is logged in (token exists)
2. Create actual borrow request (not just visiting page)
3. Switch to other user to check
4. Browser refresh (hard refresh: Ctrl+Shift+R)
5. Backend console for errors

---

## Key Endpoints

### Notifications API
```
GET    /api/notification                    - Get all notifications
GET    /api/notification/unread/count       - Get unread count
PATCH  /api/notification/:id/read           - Mark as read
PATCH  /api/notification/mark-all/read      - Mark all as read
DELETE /api/notification/:id                - Delete notification
```

### Related Endpoints (for testing)
```
POST   /api/borrow-request                  - Create request (triggers notification)
PATCH  /api/borrow-request/:id/approve      - Approve (triggers notification)
PATCH  /api/borrow-request/:id/decline      - Decline (triggers notification)
```

---

## Development Mode Features

### Hot Reload
Both backend and frontend support hot reload:
- **Backend:** Changes to files auto-restart server
- **Frontend:** Changes to files auto-update in browser

### Debug Logging
Backend logs:
- Request interceptor: Token presence
- Request details: URL and method
- Response details: Status and data

Frontend logs (check DevTools):
- API calls with headers
- React Query state
- Hook data updates

---

## Environment Variables

### Backend (.env)
```
DB_HOST=localhost              # PostgreSQL host
DB_PORT=5432                   # PostgreSQL port
DB_USERNAME=postgres           # PostgreSQL user
DB_PASSWORD=1234               # PostgreSQL password
DB_NAME=lelodedo               # Database name
JWT_SECRET=your_secret_here    # JWT signing secret (if exists)
NODE_ENV=development           # Environment
```

### Frontend (.env or .env.local)
```
VITE_API_URL=http://localhost:3000/api    # Backend API URL
```

---

## Performance Monitoring

### Frontend DevTools
1. **Network Tab**
   - Watch API calls
   - Check response times
   - Verify no 404/500 errors

2. **Performance Tab**
   - Measure page load time
   - Check for janky animations
   - Monitor memory usage

3. **React DevTools**
   - Check component renders
   - Watch hook state changes
   - Monitor query cache

### Backend Logs
Look for:
- Request/response times
- Database query timing
- Authorization errors
- Duplicate detection logs

---

## Common Commands

```bash
# Backend
npm run start:dev              # Start dev server
npm run build                  # Build for production
npm run test                   # Run tests
npm run typeorm:migration:gen  # Generate migration

# Frontend
npm run dev                    # Start dev server
npm run build                  # Build for production
npm run preview               # Preview production build
npm run lint                  # Check for linting errors

# Database (from backend dir)
npm run typeorm migration:run  # Run migrations manually
```

---

## Database Backup

Before doing major testing:
```bash
# Backup database
pg_dump -U postgres lelodedo > backup.sql

# Restore from backup
psql -U postgres lelodedo < backup.sql

# Clear notifications table
psql -U postgres -d lelodedo -c "DELETE FROM notifications;"
```

---

## Status Dashboard

After starting both servers, you should see:

```
✅ Backend Running:    http://localhost:3000
✅ Frontend Running:   http://localhost:5173
✅ Database Connected: PostgreSQL lelodedo
✅ Notifications API:  /api/notification
✅ Hot Reload Active:  Yes
✅ Ready for Testing:  YES
```

---

## Next Steps

1. **Run through test scenarios** (see NOTIFICATION_TESTING_GUIDE.md)
2. **Monitor for errors** in browser console and backend logs
3. **Test with multiple users** for notifications
4. **Performance test** with many notifications
5. **Deploy when ready** following production guidelines

---

Generated: December 5, 2025
