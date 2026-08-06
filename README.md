# WhatsApp-Style Real-Time Chat Application 💬

A full-featured WhatsApp-inspired chat application built with PERN stack, featuring real-time messaging, read receipts, notifications, and persistent message history.

## 🚀 Features

### Core Chat Functionality

- **Real-Time Messaging**: Instant message delivery using Socket.io
- **WhatsApp-Style UI**: Professional chat interface with message bubbles and proper alignment
- **Read Receipts**: Three-tier status system (sent ✓, delivered ✓✓, read ✓✓)
- **Message Persistence**: Messages survive page refresh and server restarts
- **Online/Offline Status**: Live user presence indicators
- **Typing Indicators**: Real-time typing notifications
- **Message History**: Complete conversation history with timestamp formatting

### Advanced Features

- **Smart Notifications**: Browser notifications only when not actively viewing chat
- **Unread Message Badges**: Visual indicators in sidebar with message counts
- **User Search**: Find users by name or email to start conversations
- **Message Requests**: Handle offline message delivery when users come online
- **1-on-1 Chat Logic**: Strict user-to-user messaging with proper isolation
- **Auto-Scroll**: Automatic scrolling to newest messages

### Technical Features

- **JWT Authentication**: Secure token-based auth with session management
- **Socket.io Integration**: Real-time bidirectional communication
- **Database Persistence**: PostgreSQL with proper message status tracking
- **Rate Limiting**: API protection against abuse
- **Responsive Design**: Modern UI built with React and Tailwind CSS
- **Session Management**: Temporary sessions that expire on browser close

## 🏗️ Architecture

### Frontend (Client)

- **Framework**: React 19 with Vite for fast development
- **Styling**: Tailwind CSS for WhatsApp-style design
- **Routing**: React Router DOM for navigation
- **State Management**: React Context API for chat state
- **Real-time**: Socket.io Client for live messaging
- **HTTP Client**: Axios for API calls
- **Icons**: Custom SVG icons for read receipts

### Backend (Server)

- **Runtime**: Node.js with Express
- **Database**: PostgreSQL with advanced message status tracking
- **Authentication**: JWT with bcrypt password hashing
- **Real-time**: Socket.io with custom event handlers
- **Security**: CORS, rate limiting, secure cookie handling
- **Session Management**: Database-backed session storage

## 📁 Project Structure

```
game-detector/
├── client/                 # React frontend application
│   ├── src/
│   │   ├── components/
│   │   │   ├── chat/      # Chat components (ChatWindow, UserList, etc.)
│   │   │   └── ui/        # Reusable UI components
│   │   ├── contexts/      # React contexts (Auth, Chat)
│   │   ├── pages/         # Page components
│   │   ├── layouts/       # Layout components
│   │   ├── services/      # API services
│   │   └── utils/         # Utility functions
│   └── package.json
├── server/                # Node.js backend application
│   ├── config/           # Database configuration
│   ├── controllers/      # Route controllers
│   ├── middleware/       # Custom middleware
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── socket/          # Socket.io handlers
│   ├── database/        # Database scripts and migrations
│   └── package.json
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL database
- npm or yarn

### Database Setup

1. Create a PostgreSQL database
2. Run the initialization script:
   ```bash
   cd server
   node migrate.js
   ```
3. Run the message status migration:
   ```bash
   node run_migration.js
   ```

### Environment Variables

Create a `.env` file in the `server/` directory:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/gamedetector
JWT_ACCESS_SECRET=your-jwt-access-secret
JWT_REFRESH_SECRET=your-jwt-refresh-secret
NODE_ENV=development
PORT=5000
```

### Installation Steps

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd game-detector
   ```

2. **Install server dependencies**

   ```bash
   cd server
   npm install
   ```

3. **Install client dependencies**

   ```bash
   cd ../client
   npm install
   ```

4. **Start the development servers**

   **Terminal 1 - Backend Server:**

   ```bash
   cd server
   npm start
   ```

   **Terminal 2 - Frontend Client:**

   ```bash
   cd client
   npm run dev
   ```

5. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## 📊 Database Schema

### Users Table

- `id` (Primary Key)
- `name` (VARCHAR)
- `email` (Unique VARCHAR)
- `password` (TEXT - bcrypt hashed)
- `created_at` (TIMESTAMP)

### Messages Table

- `id` (Primary Key)
- `sender_id` (Foreign Key to users)
- `receiver_id` (Foreign Key to users)
- `message` (TEXT)
- `created_at` (TIMESTAMP)
- `status` (VARCHAR: 'sent', 'delivered', 'read')

### Auth Sessions Table

- `id` (Primary Key)
- `user_id` (Foreign Key to users)
- `refresh_token` (TEXT)
- `user_agent` (TEXT)
- `ip_address` (TEXT)
- `expires_at` (TIMESTAMP)

## 🔧 API Endpoints

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user info

### Users

- `GET /api/users` - Get all users (excluding current)
- `GET /api/users/search?q={query}` - Search users by name/email
- `GET /api/users/:id` - Get specific user details

### Messages

- `GET /api/messages/:userId` - Get chat history between users
- `GET /api/messages/requests` - Get pending message requests
- `GET /api/messages/unread` - Get unread message counts
- `PUT /api/messages/read/:userId` - Mark messages as read

## 🔌 Socket.io Events

### Client to Server

- `join` - User joins chat
- `send_message` - Send a message
- `mark_as_delivered` - Mark messages as delivered
- `mark_as_read` - Mark messages as read
- `typing_start` - Start typing indicator
- `typing_stop` - Stop typing indicator

### Server to Client

- `receive_message` - New message received
- `message_status_update` - Message status changed
- `user_online` - User came online
- `user_offline` - User went offline
- `online_users` - Updated online users list
- `typing_start` - User started typing
- `typing_stop` - User stopped typing

## 🎨 UI Components

### ChatWindow

- WhatsApp-style message bubbles
- Read receipt icons with proper colors
- Auto-scroll to newest messages
- Typing indicators
- Message timestamps

### UserList

- Online/offline status indicators
- Unread message badges
- User search functionality
- Last message preview

### MessageInput

- Real-time typing indicators
- Message sending with status updates
- Keyboard shortcuts (Enter to send)

## 🔒 Security Features

- **JWT Authentication**: Secure token-based auth with access/refresh tokens
- **Session Management**: Temporary sessions that expire on browser close
- **Password Hashing**: bcrypt for secure password storage
- **Rate Limiting**: Express rate limiter for API protection
- **CORS Configuration**: Proper cross-origin resource sharing
- **Input Validation**: Server-side validation for all inputs
- **Secure Cookies**: HTTP-only cookies for token storage

## 📱 Read Receipts System

### Status Flow

1. **Sent** (✓ Gray) - Message saved to database
2. **Delivered** (✓✓ Gray) - Message received by recipient's socket
3. **Read** (✓✓ Blue) - Recipient opened the chat window

### Implementation

- Database status column with proper constraints
- Real-time status updates via Socket.io
- Frontend state management with functional updates
- WhatsApp-style SVG icons for each status

## 🔔 Notification System

### Browser Notifications

- Native Notification API integration
- Permission handling
- Smart notification logic (only when not viewing chat)
- Auto-dismiss after 5 seconds
- Click-to-focus functionality

### Unread Badges

- Red circular badges in sidebar
- Pulse animation for attention
- Count display (99+ for high counts)
- Real-time updates

## 🚀 Deployment

### Production Build

1. Build the frontend:

   ```bash
   cd client
   npm run build
   ```

2. Set production environment variables
3. Start the server:
   ```bash
   cd server
   npm start
   ```

### Environment Considerations

- Use HTTPS in production
- Configure proper CORS origins
- Set up database connection pooling
- Implement proper logging
- Use reverse proxy (nginx) for production

## 🧪 Testing

### Manual Testing Steps

1. **User Registration/Login**: Test authentication flow
2. **Real-Time Messaging**: Send messages between online users
3. **Offline Messaging**: Send messages to offline users
4. **Read Receipts**: Verify status updates (sent → delivered → read)
5. **Notifications**: Test browser notifications when not viewing chat
6. **Unread Badges**: Verify badge counts and updates
7. **Page Refresh**: Test message persistence across refreshes

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the ISC License.

## 🐛 Troubleshooting

### Common Issues

1. **Socket Connection Issues**
   - Verify Socket.io client/server versions match
   - Check JWT token in sessionStorage
   - Ensure proper CORS configuration

2. **Database Connection Error**
   - Check PostgreSQL service is running
   - Verify DATABASE_URL in .env file
   - Ensure database exists and migrations are run

3. **Authentication Issues**
   - Verify JWT secrets are set
   - Check token expiration
   - Ensure proper cookie handling

4. **Message Status Not Updating**
   - Verify database migration was run
   - Check socket event listeners
   - Ensure proper message ID handling

## 📞 Support

For issues and questions, please open an issue on the GitHub repository or contact the development team.

---

**Built with ❤️ using React, Node.js, PostgreSQL, and Socket.io**

<!-- Testing AI PR Reviewer -->
