import express from "express";
import http from "http";
import { Server } from "socket.io";
import { findUserById, isConversationParticipant } from "./db/database.ts";

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:3000",
  },
});

io.on("connection", (socket) => {
  const { userId } = socket.handshake.auth;
  const user = findUserById(Number(userId));

  if (!user) {
    socket.disconnect();
    return;
  }

  socket.data.userId = user.id;
  socket.data.name = user.name;
  socket.data.role = user.role;

  socket.join(`user:${user.id}`);

  if (user.role === "admin") {
    socket.join("admins");
  }

  console.log(`${user.name} connected as ${user.role}`);

  socket.on("message:send", (data) => {
    const userId = socket.data.userId;

    const conversationId = Number(
      data.conversationId
    );

    const allowed = isConversationParticipant(
      conversationId,
      userId
    );

    if (!allowed) {
      socket.emit("message:error", {
        message: "You cannot send to this conversation",
      });

      return;
    }

    io.to(`conversation:${conversationId}`)
      .emit("message:new", {
        conversationId,
        senderId: userId,
        content: data.content,
      });
  });

  socket.on("conversation:join", (data) => {
    const userId = socket.data.userId;

    const conversationId = Number(data.conversationId);

    const allowed = isConversationParticipant(
      conversationId,
      userId
    );

    if (!allowed) {
      socket.emit("conversation:error", {
        message: "You are not allowed to join this conversation",
      });

      return;
    }

    socket.join(`conversation:${conversationId}`);

    socket.emit("conversation:joined", {
      conversationId,
    });
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

httpServer.listen(8080, () => {
  console.log("Server is running on port 8080");
});
