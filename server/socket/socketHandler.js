const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Global online users object
let onlineUsers = {};

class SocketHandler {
  constructor(server) {
    this.io = new Server(server, {
      cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"],
        credentials: true
      },
      transports: ['websocket', 'polling'] // Allow both transports
    });
    
    this.setupMiddleware();
    this.setupEventHandlers();
  }

  setupMiddleware() {
    // Proper JWT authentication for socket connections
    this.io.use(async (socket, next) => {
      try {
        // Get token from handshake auth or cookies
        const token = socket.handshake.auth.token || 
                     socket.handshake.headers.cookie?.split('accessToken=')[1]?.split(';')[0];
        
        console.log('🔍 Backend Socket Debug:');
        console.log('- Token from auth.token:', socket.handshake.auth.token ? '✅ Found' : '❌ Not found');
        console.log('- Token from cookies:', socket.handshake.headers.cookie?.split('accessToken=')[1]?.split(';')[0] ? '✅ Found' : '❌ Not found');
        console.log('- Final token:', token ? '✅ Token exists' : '❌ No token');
        console.log('- Token length:', token?.length || 0);
        
        if (!token) {
          console.log('❌ Socket authentication failed: No token provided');
          return next(new Error('Authentication token required'));
        }

        // Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || 'secret_access');
        console.log('✅ JWT decoded successfully:', { id: decoded.id, email: decoded.email });
        
        // Get user from database
        const userResult = await db.query(
          'SELECT id, name, email FROM users WHERE id = $1',
          [decoded.id]
        );
        
        if (userResult.rows.length === 0) {
          console.log('❌ User not found in database for ID:', decoded.id);
          return next(new Error('User not found'));
        }
        
        socket.user = userResult.rows[0];
        console.log('🔐 Socket authenticated for user:', socket.user.name, '(ID:', socket.user.id, ')');
        
        next();
      } catch (error) {
        console.error('❌ Socket authentication error:', error.message);
        next(new Error('Invalid authentication token'));
      }
    });
  }

  setupEventHandlers() {
    this.io.on('connection', (socket) => {
      console.log(`User connected: ${socket.user.name} (${socket.user.id})`);
      
      // Add user to global online users object
      onlineUsers[socket.user.id] = {
        id: socket.user.id,
        name: socket.user.name,
        socketId: socket.id
      };

      // Join user to their personal room
      socket.join(`user_${socket.user.id}`);

      // Broadcast updated online users list
      this.broadcastOnlineUsers();

      // Handle joining chat
      socket.on('join', (data) => {
        console.log('👋 JOIN:', data);
        console.log(`👤 ${socket.user.name} joined chat with data:`, data);
        console.log('🌐 Current online users:', Object.keys(onlineUsers));
        
        // Broadcast user online event to all other users
        socket.broadcast.emit('user_online', {
          message: `${socket.user.name} is online 🟢`,
          onlineUsers: Object.values(onlineUsers)
        });
        
        // Send current online users list to the joining user
        socket.emit('joined', { 
          message: 'Connected to chat',
          onlineUsers: Object.values(onlineUsers),
          currentUser: {
            userId: socket.user.id,
            name: socket.user.name
          }
        });
        
        // Broadcast updated online users list to all users
        this.broadcastOnlineUsers();
      });

      // Handle sending messages
      socket.on('send_message', async (data) => {
        try {
          const { receiver_id, message } = data;
          
          console.log('📨 send_message received:', { 
            sender_id: socket.user.id, 
            receiver_id, 
            message,
            data_structure: data,
            receiver_id_type: typeof receiver_id,
            message_type: typeof message
          });
          
          // Validate input
          if (!receiver_id || !message || !message.trim()) {
            console.log('❌ Validation failed:', { receiver_id, message, messageTrim: message?.trim() });
            socket.emit('error', { 
              message: 'Receiver ID and message are required',
              details: { receiver_id, message: message?.trim() }
            });
            return;
          }

          // Convert receiver_id to integer if it's a string
          const receiverIdInt = parseInt(receiver_id);
          if (isNaN(receiverIdInt)) {
            console.log('❌ Invalid receiver_id:', receiver_id);
            socket.emit('error', { message: 'Invalid receiver ID' });
            return;
          }

          console.log('💾 Saving message to database...');
          
          // Save message to database
          const result = await db.query(
            `INSERT INTO messages (sender_id, receiver_id, message, created_at, status) 
             VALUES ($1, $2, $3, CURRENT_TIMESTAMP, 'sent') 
             RETURNING id, sender_id, receiver_id, message, created_at, status`,
            [socket.user.id, receiverIdInt, message.trim()]
          );

          const savedMessage = result.rows[0];
          console.log('✅ Message saved to database:', savedMessage);
          
          const messageData = {
            id: savedMessage.id,
            sender_id: savedMessage.sender_id,
            sender_name: socket.user.name,
            receiver_id: savedMessage.receiver_id,
            message: savedMessage.message,
            created_at: savedMessage.created_at,
            status: savedMessage.status
          };

          console.log('✅ Message saved successfully');

          // Get receiver's socket ID if they're online
          const receiver = onlineUsers[receiverIdInt];
          
          console.log('🔍 Checking receiver status:', { 
            receiverId: receiverIdInt, 
            isOnline: !!receiver, 
            onlineUsersKeys: Object.keys(onlineUsers).map(k => parseInt(k))
          });
          
          if (receiver) {
            console.log(`📤 Sending message to receiver ${receiverIdInt} via socket ${receiver.socketId}`);
            // Send message to receiver in real-time
            this.io.to(receiver.socketId).emit('receive_message', messageData);
            console.log('✅ Message sent to receiver');
          } else {
            console.log(`⚪ Receiver ${receiverIdInt} is not online - message will be delivered when they come online`);
          }

          // IMPORTANT: Also send message back to sender for instant display
          socket.emit('receive_message', messageData);
          console.log('✅ Message sent back to sender for instant display');

          console.log(`🎉 Message processed from ${socket.user.name} to user ${receiverIdInt}`);

        } catch (error) {
          console.error('❌ Error sending message:', error);
          console.error('❌ Error details:', {
            message: error.message,
            stack: error.stack,
            data: data
          });
          socket.emit('error', { 
            message: 'Failed to send message',
            error: error.message
          });
        }
      });

      // Handle typing indicators
      socket.on('typing_start', (data) => {
        const { receiver_id } = data;
        const receiver = onlineUsers[parseInt(receiver_id)];
        
        if (receiver) {
          this.io.to(receiver.socketId).emit('typing_start', {
            sender_id: socket.user.id,
            sender_name: socket.user.name
          });
        }
      });

      socket.on('typing_stop', (data) => {
        const { receiver_id } = data;
        const receiver = onlineUsers[parseInt(receiver_id)];
        
        if (receiver) {
          this.io.to(receiver.socketId).emit('typing_stop', {
            sender_id: socket.user.id
          });
        }
      });

      // Handle mark as delivered
      socket.on('mark_as_delivered', async (data) => {
        try {
          const { message_ids } = data;
          
          if (!message_ids || !Array.isArray(message_ids)) {
            socket.emit('error', { message: 'Message IDs are required' });
            return;
          }

          console.log('📨 Marking messages as delivered:', message_ids);

          // Update messages status to 'delivered' in database
          const result = await db.query(
            `UPDATE messages 
             SET status = 'delivered' 
             WHERE id = ANY($1) AND receiver_id = $2 AND status = 'sent'
             RETURNING id, sender_id, receiver_id, status`,
            [message_ids, socket.user.id]
          );

          const updatedMessages = result.rows;
          console.log('✅ Messages marked as delivered:', updatedMessages.length);

          // Group messages by sender to notify each sender
          const messagesBySender = {};
          updatedMessages.forEach(msg => {
            if (!messagesBySender[msg.sender_id]) {
              messagesBySender[msg.sender_id] = [];
            }
            messagesBySender[msg.sender_id].push(msg);
          });

          // Notify each sender about the status updates
          for (const [senderId, messages] of Object.entries(messagesBySender)) {
            const sender = onlineUsers[parseInt(senderId)];
            if (sender) {
              this.io.to(sender.socketId).emit('message_status_update', {
                message_ids: messages.map(m => m.id),
                status: 'delivered',
                updated_by: socket.user.id
              });
              console.log(`📤 Sent delivered status to sender ${senderId}`);
            }
          }

        } catch (error) {
          console.error('❌ Error marking messages as delivered:', error);
          socket.emit('error', { message: 'Failed to mark messages as delivered' });
        }
      });

      // Handle mark as read
      socket.on('mark_as_read', async (data) => {
        try {
          const { message_ids } = data;
          
          if (!message_ids || !Array.isArray(message_ids)) {
            socket.emit('error', { message: 'Message IDs are required' });
            return;
          }

          console.log('📖 Marking messages as read:', message_ids);

          // Update messages status to 'read' in database
          const result = await db.query(
            `UPDATE messages 
             SET status = 'read' 
             WHERE id = ANY($1) AND receiver_id = $2 AND status IN ('sent', 'delivered')
             RETURNING id, sender_id, receiver_id, status`,
            [message_ids, socket.user.id]
          );

          const updatedMessages = result.rows;
          console.log('✅ Messages marked as read:', updatedMessages.length);

          // Group messages by sender to notify each sender
          const messagesBySender = {};
          updatedMessages.forEach(msg => {
            if (!messagesBySender[msg.sender_id]) {
              messagesBySender[msg.sender_id] = [];
            }
            messagesBySender[msg.sender_id].push(msg);
          });

          // Notify each sender about the status updates
          for (const [senderId, messages] of Object.entries(messagesBySender)) {
            const sender = onlineUsers[parseInt(senderId)];
            if (sender) {
              this.io.to(sender.socketId).emit('message_status_update', {
                message_ids: messages.map(m => m.id),
                status: 'read',
                updated_by: socket.user.id
              });
              console.log(`📤 Sent read status to sender ${senderId}`);
            }
          }

        } catch (error) {
          console.error('❌ Error marking messages as read:', error);
          socket.emit('error', { message: 'Failed to mark messages as read' });
        }
      });

      // Handle marking messages as read (legacy - keep for compatibility)
      socket.on('mark_messages_read', async (data) => {
        try {
          const { sender_id } = data;
          
          // Mark messages as read in database
          await db.query(
            `UPDATE messages 
             SET is_read = TRUE 
             WHERE sender_id = $1 AND receiver_id = $2 AND is_read = FALSE`,
            [sender_id, socket.user.id]
          );

          // Notify sender that messages were read
          const sender = onlineUsers[parseInt(sender_id)];
          if (sender) {
            this.io.to(sender.socketId).emit('messages_read', {
              reader_id: socket.user.id,
              reader_name: socket.user.name
            });
          }

          console.log(`Messages marked as read by ${socket.user.name} from user ${sender_id}`);
        } catch (error) {
          console.error('Error marking messages as read:', error);
          socket.emit('error', { message: 'Failed to mark messages as read' });
        }
      });

      // Handle disconnect
      socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.user.name} (${socket.user.id})`);
        
        // Find user in global online users object
        const userEntry = Object.entries(onlineUsers).find(
          ([_, value]) => value.socketId === socket.id
        );

        if (userEntry) {
          const userName = userEntry[1].name;
          
          // Remove user from global online users object
          delete onlineUsers[userEntry[0]];
          
          // Broadcast user offline event to all other users
          socket.broadcast.emit('user_offline', {
            message: `${userName} went offline ⚪`,
            onlineUsers: Object.values(onlineUsers)
          });
          
          // Broadcast updated online users list to all users
          this.io.emit('online_users', Object.values(onlineUsers));
        }
      });
    });
  }

  broadcastOnlineUsers() {
    console.log('Broadcasting online users:', Object.values(onlineUsers).map(u => u.name));
    this.io.emit('online_users', Object.values(onlineUsers)); // Send full user objects
  }

  getOnlineUsersList() {
    return Object.entries(onlineUsers).map(([userId, user]) => ({
      id: parseInt(userId),
      name: user.name,
      userId: parseInt(userId),
      socketId: user.socketId,
      joinedAt: user.joinedAt
    }));
  }

  // Method to get online users count
  getOnlineUsersCount() {
    return Object.keys(onlineUsers).length;
  }
}

module.exports = SocketHandler;
