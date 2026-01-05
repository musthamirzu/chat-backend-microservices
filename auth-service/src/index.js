console.log("✅ auth-service index.js started");

const express = require("express");
const mongoose = require("mongoose");
const authRoutes = require("./routes/auth.routes");
const startGrpcServer = require("./grpc/server");


const PORT = 5000;
const app = express();

const cors = require("cors");

app.use(cors({
  origin: true,          // ✅ allow ALL origins (safe for dev)
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.options("*", cors()); // ✅ VERY IMPORTANT for preflight



app.use(express.json());
console.log("✅ express.json enabled");




mongoose.connect("mongodb://mongo:27017/auth");

app.use("/auth", authRoutes);
console.log("✅ auth routes mounted at /auth");



app.listen(PORT, () => {
  console.log(`Auth HTTP running on ${PORT}`);
});


startGrpcServer();
