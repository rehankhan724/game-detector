require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const http = require("http");
const pool = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const checkRoutes = require("./routes/checkRoutes");
const gameRoutes = require("./routes/gameRoutes");
const reviewRoutesNew = require("./routes/reviewRoutesNew");
const messageRoutes = require("./routes/messages");
const userRoutes = require("./routes/userRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const superadminRoutes = require("./routes/superadminRoutes");
const buildRoutes = require("./routes/buildRoutes");

const SocketHandler = require("./socket/socketHandler");

// Force login on EVERY server restart - Nuclear authentication reset
const clearAllSessionsOnBoot = async () => {
  try {
    await pool.query("DELETE FROM auth_sessions");
    console.log(
      "ðŸ”¥ All active sessions wiped on server restart. Forced login required.",
    );
  } catch (error) {
    console.error("âŒ Error wiping sessions on boot:", error);
  }
};

const app = express();

// Middleware
const ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. Postman, curl)
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS blocked: ${origin}`));
      }
    },
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.set("trust proxy", 1);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/check", checkRoutes);
app.use("/api/games", gameRoutes);
app.use("/api/reviews", reviewRoutesNew);
app.use("/api/messages", messageRoutes);
app.use("/api/users", userRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/superadmin", superadminRoutes);
app.use("/api/builds", buildRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

const PORT = process.env.PORT || 5000;

// âœ… CREATE SERVER
const server = http.createServer(app);

global.onlineUsers = new Map();

// âœ… INIT SOCKET HERE (NOT INSIDE listen)
new SocketHandler(server);

// âœ… START SERVER
const startServer = async () => {
  await clearAllSessionsOnBoot();
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
