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

  console.log("Socket ID:", socket.id);
  console.log("User ID:", socket.data.userId);
  console.log("Role:", socket.data.role);

  socket.on("message:send", (data) => {
    const senderId = socket.data.userId;
    const senderRole = socket.data.role;

    console.log("Sender ID:", senderId);
    console.log("Sender Role:", senderRole);
    console.log("Content:", data.content);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

httpServer.listen(8080, () => {
  console.log("Server is running on port 8080");
});
