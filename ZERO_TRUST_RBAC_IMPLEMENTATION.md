# Zero-Trust RBAC Implementation Summary

## Overview

This document summarizes the complete implementation of a Zero-Trust Role-Based Access Control (RBAC) system for the game-detector PERN stack application.

## Database Schema

### `data_access_requests` Table

**Exact column names as specified:**

- `id` (SERIAL PRIMARY KEY)
- `superadmin_id` (INTEGER, FK to users.id)
- `target_user_id` (INTEGER, FK to users.id)
- `status` (VARCHAR(20), default 'pending', check constraint: 'pending', 'accepted', 'rejected')
- `created_at` (TIMESTAMP, default CURRENT_TIMESTAMP)
- `updated_at` (TIMESTAMP, default CURRENT_TIMESTAMP, auto-updated)

**Indexes:**

- `idx_data_access_requests_target_user` on (target_user_id, status)
- `idx_data_access_requests_superadmin` on (superadmin_id, status)

**Constraints:**

- UNIQUE(superadmin_id, target_user_id) - ensures one active request per pair

## Step 1: Dynamic RBAC Middleware

**File:** `server/middleware/authMiddleware.js`

### `requireRole` Factory Function

```javascript
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Requires one of the following roles: ${allowedRoles.join(", ")}`,
      });
    }
    return next();
  };
};
```

**Usage Examples:**

- `requireRole('superadmin')` - Only superadmins
- `requireRole('admin', 'superadmin')` - Admins and superadmins
- `requireRole('user', 'manager', 'admin', 'superadmin')` - Any authenticated user

## Step 2: Superadmin APIs

**File:** `server/controllers/superadminController.js`

### Endpoints:

1. **GET `/api/superadmin/users`** - `getAllUsers`
   - Fetches all users with their roles
   - Includes data access status for each user (for the requesting superadmin)
   - Returns: `{ success: true, users: [...], total: number }`

2. **PUT `/api/superadmin/users/role`** - `updateRole`
   - Updates a user's role via dropdown selection
   - Body: `{ userId, newRole }`
   - Prevents superadmin from demoting themselves
   - Returns: `{ success: true, message, user }`

3. **POST `/api/superadmin/users/search-request-access`** - `searchAndRequestAccess`
   - Search for user by **exact email or username**
   - Creates data access request if user found
   - Body: `{ searchTerm }`
   - Returns: `{ success: true, message, request, targetUser }`
   - Error if user not found, already requested, or self-request

4. **GET `/api/superadmin/users/:userId/accepted-data`** - `getAcceptedUserData`
   - **CRITICAL SQL LOGIC:** Uses JOIN on `data_access_requests` with exact WHERE clause:
     ```sql
     WHERE dar.superadmin_id = $1
       AND dar.target_user_id = $2
       AND dar.status = 'accepted'
     ```
   - Returns 403 if status is not 'accepted'
   - Returns user data + game check history if access granted
   - Returns: `{ success: true, userData, accessGranted }`

## Step 3: User Consent APIs

**File:** `server/controllers/userController.js`

### Endpoints:

1. **GET `/api/users/data-requests/pending`** - `getPendingDataRequests`
   - Fetches pending requests where current user is the target
   - SQL: JOIN `data_access_requests` with `users` on `superadmin_id`
   - Returns: `{ success: true, requests: [...], total: number }`
   - Each request includes: `id`, `requester_name`, `requester_email`, `requester_role`, `created_at`

2. **PUT `/api/users/data-requests/:requestId/respond`** - `handleAccessRequest`
   - Updates request status to 'accepted' or 'rejected'
   - Only allows target user to respond (WHERE target_user_id = current user)
   - Body: `{ status }`
   - Returns: `{ success: true, message, request }`

## Step 4: Superadmin Dashboard UI

**File:** `client/src/pages/SuperadminDashboard.jsx`

### Features:

1. **Top Section: Search Bar**
   - Input field for exact email or username
   - "Request Access" button
   - Calls `POST /api/superadmin/users/search-request-access`
   - Shows loading state and success/error messages

2. **Stats Cards**
   - Total Users, Superadmins, Admins, Managers counts

3. **User Management Table**
   - Columns: User, Email, Role (dropdown), Premium, Joined, Actions
   - Role dropdown: 'user', 'manager', 'admin', 'superadmin'
   - Instant role update on change
   - Prevents self-demotion

4. **Action Column Logic**
   - **No access:** "Request Access" button
   - **Pending:** Yellow badge with clock icon
   - **Accepted:** Green "Manage Data" button (opens modal)
   - **Rejected:** Red badge with X icon

5. **User Data Modal**
   - Shows when access is accepted
   - Displays: Name, Email, Role, Premium status
   - Shows game check history (last 10 checks)

## Step 5: User Privacy UI

**File:** `client/src/pages/Profile.jsx`

### Features:

1. **Privacy & Security Section**
   - Explains data access control
   - Shows pending data access requests

2. **Pending Requests Display**
   - Alert card for each request
   - Shows requester name, email, role badge
   - Message: "A [role] has requested access to view your personal data"
   - Timestamp of request

3. **Action Buttons**
   - **Accept:** Green button, updates status to 'accepted'
   - **Reject:** Red button, updates status to 'rejected'
   - Refreshes list after action

## API Routes Summary

### Superadmin Routes

```
GET    /api/superadmin/users                    - Get all users
PUT    /api/superadmin/users/role               - Update user role
POST   /api/superadmin/users/search-request-access - Search & request access
POST   /api/superadmin/users/:userId/request-access - Request access by ID (legacy)
GET    /api/superadmin/users/:userId/accepted-data - Get user data (if accepted)
GET    /api/superadmin/users/:userId/sensitive-data - Legacy alias
```

### User Routes

```
GET    /api/users/data-requests/pending         - Get pending requests
PUT    /api/users/data-requests/:requestId/respond - Respond to request
PUT    /api/users/data-requests/:requestId/handle  - Alias for respond
```

## Security Features

1. **Zero-Trust Verification**
   - Every data access check verifies `data_access_requests` table
   - Superadmin can ONLY access data if `status = 'accepted'`
   - SQL enforces: `WHERE dar.superadmin_id = $1 AND dar.target_user_id = $2 AND dar.status = 'accepted'`

2. **Role-Based Access Control**
   - Dynamic `requireRole` middleware
   - All superadmin routes protected by `isSuperAdmin`
   - User consent routes protected by `verifyAccessToken`

3. **User Consent**
   - Users must explicitly accept requests
   - Can reject requests at any time while pending
   - Full transparency about who is requesting access

4. **Self-Protection**
   - Superadmins cannot demote themselves
   - Cannot request access to own data

## Database Migration

Run the migration file to create/update the schema:

```bash
node server/run_data_access_migration.js
```

Or manually execute:

```sql
-- See database/create_data_access_requests_table.sql
```

## Testing Checklist

- [ ] Create superadmin account
- [ ] Login as superadmin, access dashboard
- [ ] Search for user by exact email
- [ ] Verify data access request created in DB
- [ ] Login as target user, see pending request in Profile
- [ ] Accept request
- [ ] Login as superadmin, verify "Manage Data" button appears
- [ ] Click button, verify user data is displayed
- [ ] Try to access another user's data without acceptance (should fail with 403)
- [ ] Test role dropdown changes
- [ ] Test reject functionality
- [ ] Verify `requireRole` middleware blocks unauthorized access

## Implementation Complete ✅

All five steps have been successfully implemented with:

- Exact column names as specified (`superadmin_id`, `target_user_id`)
- Proper SQL JOIN logic for zero-trust verification
- Complete UI for both superadmin and user
- Role management via dropdowns
- Search by email/username functionality
- User consent workflow
