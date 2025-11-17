const express = require("express");
const cors = require("cors");
require("dotenv").config();

const sequelize = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const chatRoutes = require("./routes/chatRoutes");

const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

// Initialize
const app = express();
app.use(cors());
app.use(express.json());

// Rate limiters
const { generalLimiter, authLimiter } = require("./middleware/rateLimiter");
app.use(generalLimiter);
app.use("/api/login", authLimiter);
app.use("/api/register", authLimiter);

// REST Routes
app.use("/api", userRoutes);
app.use("/api/chat", chatRoutes);

// Create HTTP + Socket Server
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

// Middleware for socket auth
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = decoded.user;
    next();
  } catch (err) {
    next(new Error("Invalid token"));
  }
});

// WebSocket Events
io.on("connection", (socket) => {
  console.log("User connected:", socket.user.id);

  socket.on("join_room", (roomId) => {
    socket.join(roomId);
  });

  socket.on("send_message", (data) => {
    io.to(data.roomId).emit("receive_message", {
      senderId: socket.user.id,
      roomId: data.roomId,
      content: data.content,
      createdAt: new Date()
    });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.user.id);
  });
});

// Start server
const PORT = process.env.PORT || 5000;

sequelize.sync().then(() => {
  server.listen(PORT, () =>
    console.log(`Server running on port ${PORT}`)
  );
});
