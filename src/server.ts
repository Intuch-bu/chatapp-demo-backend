import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:3000"
    },
});

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("message:send", (data) => {
    console.log("Received:", data);
    socket.broadcast.emit("message:new", data);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

httpServer.listen(8080, () => {
  console.log("Server is running on port 8080");
});
