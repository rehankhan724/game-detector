require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const http = require('http');
const pool = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const checkRoutes = require('./routes/checkRoutes');
const gameRoutes = require('./routes/gameRoutes');
const reviewRoutesNew = require('./routes/reviewRoutesNew');
const messageRoutes = require('./routes/messages');
const userRoutes = require('./routes/userRoutes');

const SocketHandler = require('./socket/socketHandler');

// Force login on EVERY server restart - Nuclear authentication reset
const clearAllSessionsOnBoot = async () => {
  try {
    await pool.query('DELETE FROM auth_sessions');
    console.log('🔥 All active sessions wiped on server restart. Forced login required.');
  } catch (error) {
    console.error('❌ Error wiping sessions on boot:', error);
  }
};

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.set('trust proxy', 1);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/check', checkRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/reviews', reviewRoutesNew);
app.use('/api/messages', messageRoutes);
app.use('/api/users', userRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;

// ✅ CREATE SERVER
const server = http.createServer(app);

// ✅ INIT SOCKET HERE (NOT INSIDE listen)
new SocketHandler(server);

// ✅ START SERVER
const startServer = async () => {
  await clearAllSessionsOnBoot();
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();