import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:3000",
  },
});

io.on("connection", (socket) => {
  const { userId, role } = socket.handshake.auth;

  socket.data.userId = userId;
  socket.data.role = role;

  socket.join(`user:${userId}`)

  if (role === "admin") {
    socket.join("admins");
  }

  console.log(`User ${userId} connected as ${role}`)

  socket.on("message:send", (data) => {
    const senderId = socket.data.userId;
    const senderRole = socket.data.role;

    if (senderRole === "user") {
      io.to("admins").emit("message:new", {
        senderId,
        content: data.content,
      });
    }
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

httpServer.listen(8080, () => {
  console.log("Server is running on port 8080");
});
