
require("dotenv").config();

const WebSocket = require("ws");
const mongoose = require("mongoose");
const Message = require("./models/Message");
const verifyJwt = require("./middleware/verifyJwt");

console.log("JWT_SECRET in chat-service:", process.env.JWT_SECRET);

mongoose
  .connect("mongodb://mongo:27017/chat")
  .then(() => console.log("Chat DB connected"))
  .catch(console.error);

const wss = new WebSocket.Server({ port: 6000 });
console.log("Chat WebSocket running on 6000");

const rooms = new Map();

function joinRoom(ws, roomId) {
  if (!rooms.has(roomId)) rooms.set(roomId, new Set());
  rooms.get(roomId).add(ws);
  ws.roomId = roomId;
}

function leaveRoom(ws) {
  if (!ws.roomId) return;
  rooms.get(ws.roomId)?.delete(ws);
}

wss.on("connection", async (ws, req) => {
  try {
    const url = new URL(req.url, "http://localhost:6000");
    const token = url.searchParams.get("token");

    const decoded = verifyJwt(token);
    if (!decoded) throw new Error("Invalid token");
    console.log(decoded,"decoded")

    ws.userId = decoded.userId;
    console.log("WS user connected:", ws.userId);

    ws.on("message", async (data) => {
      let payload;
      try {
        payload = JSON.parse(data.toString());
      } catch {
        return;
      }

      // JOIN ROOM
      if (payload.type === "join") {
        leaveRoom(ws);
        joinRoom(ws, payload.roomId);

        const history = await Message.find({ roomId: payload.roomId })
          .sort({ createdAt: 1 })
          .limit(20)
          .lean();

        ws.send(JSON.stringify({ type: "history", messages: history }));
        ws.send(JSON.stringify({ type: "system", message: "Joined room" }));
        return;
      }

      // SEND MESSAGE
      if (payload.type === "message") {
        if (!ws.roomId) return;

        const saved = await Message.create({
          roomId: ws.roomId,
          userId: ws.userId,
          text: payload.text,
        });

        rooms.get(ws.roomId)?.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({
              type: "message",
              userId: ws.userId,
              text: saved.text,
              createdAt: saved.createdAt
            }));
          }
        });
      }
    });

    ws.on("close", () => {
      leaveRoom(ws);
      console.log(" WS disconnected:", ws.userId);
    });

  } catch (err) {
    console.error(" WS AUTH FAILED:", err.message);
    ws.close(1008, "Unauthorized");
  }
});
