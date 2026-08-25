import { WebSocketServer, type RawData, type WebSocket } from "ws";

const wss = new WebSocketServer({
  port: 8080,
});

console.log("Websocket server running on ws://localhost:8080");

wss.on("connection", (socket: WebSocket) => {
  console.log("Client connected");

  socket.on("message", (data: RawData) => {
    const message = data.toString();

    console.log("Received", message);

    if (message === "ping") {
      socket.send("pong");
      console.log("Sent pong");
    }
  });

  socket.on("close", () =>{
    console.log("Client disconnected");
  })
});
