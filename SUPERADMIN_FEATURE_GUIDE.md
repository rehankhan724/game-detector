# Superadmin Dashboard & Data Access Request System

Complete implementation guide for the superadmin role management and privacy consent system.

## 📋 Overview

This update adds:

- **Role-based access control** with 4 roles: `user`, `manager`, `admin`, `superadmin`
- **Superadmin Dashboard** for managing user roles
- **Data Access Request System** for privacy-compliant access to user data
- **User Privacy Controls** to accept/reject data access requests

## 🗄️ Database Migration

### Step 1: Run the Migration

```bash
# From project root
node server/run_data_access_migration.js
```

Or manually run the SQL:

```bash
psql -U your_username -d game_detector -f database/create_data_access_requests_table.sql
```

### Step 2: Set Superadmin Role

After migration, manually assign the superadmin role to your account:

```sql
UPDATE users
SET role = 'superadmin'
WHERE email = 'your-email@example.com';
```

### Step 3: Restart Server

```bash
# Stop current server (Ctrl+C)
# Then restart
cd server
npm start
```

## 🎯 Features

### 1. Superadmin Dashboard (`/superadmin`)

**Access:** Only users with `role = 'superadmin'`

**Features:**

- View all users in a table with stats
- Change user roles via dropdown (user, manager, admin, superadmin)
- Request data access to view user's personal information
- View sensitive user data (only if access is accepted)
- Real-time status indicators for data access requests

**Routes:**

- `GET /api/superadmin/users` - Get all users with access status
- `PUT /api/superadmin/users/role` - Update user role
- `POST /api/superadmin/users/:userId/request-access` - Request data access
- `GET /api/superadmin/users/:userId/sensitive-data` - View user data (if accepted)

### 2. User Privacy Controls

**Access:** All authenticated users

**Location:** Profile page → Privacy & Security section

**Features:**

- View pending data access requests
- Accept or reject requests from superadmins
- See requester information (name, email, role)
- Security settings overview

**Routes:**

- `GET /api/users/data-requests/pending` - Get pending requests
- `PUT /api/users/data-requests/:requestId/respond` - Accept/Reject request

## 🏗️ Architecture

### Backend Structure

```
server/
├── middleware/
│   └── authMiddleware.js      # isSuperAdmin, isAdmin (updated)
├── models/
│   └── userModel.js           # New methods for roles & data access
├── controllers/
│   ├── superadminController.js # Superadmin APIs
│   ├── userController.js       # User consent APIs (updated)
│   └── authController.js       # Role in user response (updated)
├── routes/
│   ├── superadminRoutes.js     # New superadmin routes
│   └── userRoutes.js           # Updated with consent routes
└── index.js                    # Route registration (updated)
```

### Frontend Structure

```
client/src/
├── components/
│   ├── SuperAdminRoute.jsx     # Protected route for superadmin
│   └── AdminRoute.jsx          # Updated to allow admin & superadmin
├── pages/
│   ├── SuperadminDashboard.jsx # Main superadmin UI
│   └── Profile.jsx             # Updated with Privacy section
├── contexts/
│   └── AuthContext.jsx         # User role in context
└── App.jsx                     # Route configuration (updated)
```

### Database Schema

```sql
-- Users table (updated)
ALTER TABLE users ADD COLUMN role VARCHAR(50) DEFAULT 'user';

-- New table for privacy consent
CREATE TABLE data_access_requests (
    id SERIAL PRIMARY KEY,
    requester_id INTEGER REFERENCES users(id),
    target_user_id INTEGER REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'pending'
        CHECK (status IN ('pending', 'accepted', 'rejected')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(requester_id, target_user_id)
);
```

## 🔐 Security Features

### 1. Role-Based Access Control

- **Middleware protection:** All superadmin routes require `isSuperAdmin` middleware
- **Self-protection:** Superadmins cannot demote themselves
- **Privacy enforcement:** User data only accessible with explicit consent

### 2. Data Access Workflow

1. **Request:** Superadmin requests access to user's data
2. **Pending:** Request status is 'pending' until user responds
3. **User Action:** User can Accept or Reject the request
4. **Access Granted:** If accepted, superadmin can view sensitive data
5. **Access Denied:** If rejected, superadmin receives 403 error

### 3. Privacy by Design

- Users have full control over who accesses their data
- All access requests are logged in the database
- Sensitive data endpoints return 403 without consent
- No data access without explicit user permission

## 🎨 UI Components

### Superadmin Dashboard

- **Stats Cards:** Total users, superadmins, admins, managers
- **User Table:** Sortable list with role dropdowns
- **Action Buttons:** Request Access, View Data (based on status)
- **Data Modal:** Displays user info and game check history
- **Status Indicators:** Visual feedback for access request status

### Profile Privacy Section

- **Pending Requests:** Prominent alert cards for each request
- **Action Buttons:** Green Accept / Red Reject buttons
- **Requester Info:** Name, email, role with color-coded badges
- **Security Settings:** 2FA, session management, data export

## 🧪 Testing

### Test as Superadmin

1. **Set your role:**

   ```sql
   UPDATE users SET role = 'superadmin' WHERE email = 'your-email';
   ```

2. **Login and navigate to `/superadmin`**

3. **Test features:**
   - Change user roles via dropdown
   - Request data access for a user
   - View the pending status
   - After user accepts, view their data

### Test as Regular User

1. **Login as a regular user**

2. **Go to Profile page**

3. **Check Privacy & Security section**

4. **If you have pending requests:**
   - See the request details
   - Accept or reject the request

## 🔄 Role Hierarchy

```
superadmin (highest)
    ↓ can manage
admin
    ↓ can manage
manager
    ↓ can manage
user (lowest)
```

### Permissions

| Role       | View Users | Edit Roles        | Request Data Access | View Sensitive Data |
| ---------- | ---------- | ----------------- | ------------------- | ------------------- |
| user       | ❌         | ❌                | ❌                  | ❌                  |
| manager    | ✅ (basic) | ❌                | ❌                  | ❌                  |
| admin      | ✅         | ✅ (user/manager) | ❌                  | ❌                  |
| superadmin | ✅         | ✅ (all roles)    | ✅                  | ✅ (with consent)   |

## 🛠️ API Reference

### Superadmin Endpoints

#### Get All Users

```
GET /api/superadmin/users
Response: { success: true, users: [...], total: number }
```

#### Update User Role

```
PUT /api/superadmin/users/role
Body: { userId: number, newRole: string }
Response: { success: true, message: string, user: object }
```

#### Request Data Access

```
POST /api/superadmin/users/:userId/request-access
Response: { success: true, message: string, request: object }
```

#### Get Sensitive User Data

```
GET /api/superadmin/users/:userId/sensitive-data
Headers: Requires accepted data access request
Response: { success: true, userData: object }
Error: 403 if access not granted
```

### User Consent Endpoints

#### Get Pending Requests

```
GET /api/users/data-requests/pending
Response: { success: true, requests: [...], total: number }
```

#### Respond to Request

```
PUT /api/users/data-requests/:requestId/respond
Body: { status: 'accepted' | 'rejected' }
Response: { success: true, message: string, request: object }
```

## 📝 Migration Checklist

- [ ] Run database migration script
- [ ] Set superadmin role for your account
- [ ] Restart server
- [ ] Verify `/superadmin` route is accessible
- [ ] Test role change functionality
- [ ] Test data access request flow
- [ ] Test user consent in Profile page
- [ ] Verify 403 errors for unauthorized access

## 🐛 Troubleshooting

### Migration Fails

```bash
# Check database connection
psql -U your_username -d game_detector

# Run migration manually
\i database/create_data_access_requests_table.sql
```

### Can't Access Superadmin Dashboard

1. Verify role in database:
   ```sql
   SELECT email, role FROM users WHERE email = 'your-email';
   ```
2. Restart server after role change
3. Clear browser cache and re-login

### Data Access Not Working

1. Check if request exists:
   ```sql
   SELECT * FROM data_access_requests
   WHERE requester_id = 1 AND target_user_id = 2;
   ```
2. Verify user accepted the request (status = 'accepted')
3. Check browser console for API errors

## 📚 Additional Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [React Router DOM](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Express.js Middleware](https://expressjs.com/en/guide/using-middleware.html)

## 🤝 Support

For issues or questions:

1. Check this documentation
2. Review the code comments
3. Check database logs
4. Test API endpoints with Postman

---

**Version:** 1.0.0  
**Last Updated:** 2026-05-17  
**Author:** Development Team
