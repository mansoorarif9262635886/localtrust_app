require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { connectDB } = require("./config/db");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const authRoutes = require("./routes/auth");
const queryRoutes = require("./routes/queries");
const communityRoutes = require("./routes/community");
const messageRoutes = require("./routes/messages");

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

const allowedOrigins = new Set([
  CLIENT_URL,
  "https://localtrust-app.onrender.com",
  "capacitor://localhost",
  "http://localhost",
  "https://localhost",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept"],
  })
);
app.use(express.json({ limit: "5mb" }));

// Health check
app.get("/api/health", (_req, res) => {
  const readyStates = ["disconnected", "connected", "connecting", "disconnecting"];
  const dbState = readyStates[mongoose.connection.readyState] || "unknown";
  res.json({
    status: "ok",
    service: "localtrust-api",
    database: dbState,
    dbName: mongoose.connection.name || null,
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", authRoutes);
app.use("/api/queries", queryRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api", communityRoutes);

// 404 + unified JSON error handler
app.use(notFoundHandler);
app.use(errorHandler);

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`LocalTrust API server running at http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  start().catch((err) => {
    console.error("Failed to start LocalTrust API server:", err.message);
    process.exit(1);
  });
}

module.exports = app;
