import { WebSocketServer, RawData, WebSocket } from "ws";

const wss = new WebSocketServer({
  port: 8080,
});

console.log("Websocket server running on ws://localhost:8080");

wss.on("connection", (socket: WebSocket) => {
  console.log("Client connected");

  console.log("Total clients connected:", wss.clients.size);

  socket.on("message", (data: RawData) => {
    const message = data.toString();

    console.log("Received", message);

    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        if (client !== socket) {
          client.send(message);
        }
      }
    });
  });

  socket.on("close", () => {
    console.log("Client disconnected");
    console.log("Total clients connected:", wss.clients.size);
  });
});
