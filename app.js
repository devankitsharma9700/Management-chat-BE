const express = require("express");
const cors = require("cors");
require("dotenv").config();

const sequelize = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const chatRoutes = require("./routes/chatRoutes");

const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

// REST Routes
app.use("/api", userRoutes);
app.use("/api/chat", chatRoutes);

// Create server
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

// Auth for sockets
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

// SOCKET EVENTS
io.on("connection", (socket) => {
  console.log("User connected:", socket.user.id);

  // JOIN A ROOM
  socket.on("join_room", (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.user.id} joined room ${roomId}`);
  });

  // TYPING INDICATOR
  socket.on("typing", (roomId) => {
    socket.to(roomId).emit("typing", {
      userId: socket.user.id
    });
  });

  socket.on("stop_typing", (roomId) => {
    socket.to(roomId).emit("stop_typing", {
      userId: socket.user.id
    });
  });

  // SEND MESSAGE
  socket.on("send_message", (data) => {
    const msg = {
      senderId: socket.user.id,
      roomId: data.roomId,
      content: data.content,
      createdAt: new Date()
    };

    io.to(data.roomId).emit("receive_message", msg);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.user.id);
  });
});

// Start
const PORT = process.env.PORT || 5000;
sequelize.sync().then(() => {
  server.listen(PORT, () =>
    console.log(`Server running on port ${PORT}`)
  );
});
