const dns = require("dns");
const mongoose = require("mongoose");

function ensureSrvDnsResolver(uri) {
  if (!uri.startsWith("mongodb+srv://")) return;
  const current = dns.getServers();
  const isLoopbackOnly =
    current.length === 0 ||
    current.every((ip) => ip === "127.0.0.1" || ip === "::1");
  if (isLoopbackOnly) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  }
}

/**
 * Connect to MongoDB Atlas using MONGO_URI from environment variables.
 */
async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri) {
    throw new Error(
      "Missing MONGO_URI environment variable. Copy server/.env.example to server/.env and add your MongoDB Atlas connection string."
    );
  }
  if (uri.includes("<password>") || uri.includes("<db_password>")) {
    throw new Error(
      "MONGO_URI still contains the <password> placeholder. Replace <password> in server/.env with your actual MongoDB Atlas database user password (URL-encode special characters like @ -> %40, # -> %23)."
    );
  }

  ensureSrvDnsResolver(uri);
  mongoose.set("strictQuery", true);

  let conn;
  try {
    conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
  } catch (err) {
    if (
      uri.startsWith("mongodb+srv://") &&
      err &&
      (err.syscall === "querySrv" || /querySrv/i.test(err.message || ""))
    ) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
      conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
      });
    } else {
      throw err;
    }
  }

  console.log(`MongoDB Atlas connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = { connectDB, disconnectDB };
